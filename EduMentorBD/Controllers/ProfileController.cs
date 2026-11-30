using EduMentorBD.Application.DTOs.Profile;
using EduMentorBD.Domain.Entities;
using EduMentorBD.Persistence.Context;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace EduMentorBD.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    public class ProfileController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly ApplicationDbContext _context;

        public ProfileController(UserManager<ApplicationUser> userManager, ApplicationDbContext context)
        {
            _userManager = userManager;
            _context = context;
        }

        // ==========================================================
        // 1. GET STUDENT PROFILE (Your Existing Code)
        // ==========================================================
        [HttpGet("student")]
        [Authorize(Roles = "Student")]
        public async Task<ActionResult<StudentProfileDto>> GetStudentProfile()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var student = await _context.Students
                .Include(s => s.Enrollments)
                .FirstOrDefaultAsync(s => s.Id == userId);

            if (student == null) return NotFound("Student profile not found.");

            return new StudentProfileDto
            {
                FullName = student.FullName,
                Email = student.Email,
                Phone = student.PhoneNumber,
                Address = student.Address,
                ProfilePictureUrl = student.ProfilePictureUrl,
                DateOfBirth = student.DateOfBirth,
                SchoolName = student.SchoolName,
                CollegeName = student.CollegeName,
                ParentPhone = student.GuardianPhone,
                GuardianName = student.GuardianName,
                ClassLevel = student.ClassLevel,
                Board = student.Board,
                ExamYear = student.ExamYear
            };
        }

        // ==========================================================
        // 2. UPDATE STUDENT PROFILE (Your Existing Code)
        // =========================================// INSIDE ProfileController.cs
        [HttpPut("student")]
        [Authorize(Roles = "Student")]
        public async Task<IActionResult> UpdateStudentProfile([FromForm] StudentUpdateDto model)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();
            var user = await _userManager.FindByIdAsync(userId);

            // 1. Fetch Student Data
            var student = await _context.Students.FirstOrDefaultAsync(s => s.Id == userId);

            if (user == null) return NotFound("User account not found");

            // 2. Auto-Create Student if missing (Safety Net)
            if (student == null)
            {
                student = new Student { Id = userId, CreatedAt = DateTime.UtcNow, IsActive = true };
                _context.Students.Add(student);
            }

            // 3. Update Base User Info (Name/Phone)
            if (!string.IsNullOrEmpty(model.FullName)) user.FullName = model.FullName;
            if (!string.IsNullOrEmpty(model.Phone)) user.PhoneNumber = model.Phone;

            // 4. Update Student Details
            user.Address = model.Address ?? user.Address;
            user.SchoolName = model.SchoolName ?? user.SchoolName;
            user.CollegeName = model.CollegeName ?? user.CollegeName;
            user.Group = model.Group ?? user.Group;
            user.ClassLevel = model.ClassLevel ?? user.ClassLevel;
            user.Board = model.Board ?? user.Board;
            if (model.ExamYear.HasValue) user.ExamYear = model.ExamYear.Value;

            // 5. Guardian Info
            var incomingGuardianPhone = model.GuardianPhoneInput ?? model.ParentPhone;
            if (!string.IsNullOrEmpty(incomingGuardianPhone)) user.GuardianPhone = incomingGuardianPhone;
            if (!string.IsNullOrEmpty(model.GuardianName)) user.GuardianName = model.GuardianName;

            // 6. Date of Birth
            if (model.DateOfBirth.HasValue && model.DateOfBirth.Value.Year > 1900)
            {
                user.DateOfBirth = model.DateOfBirth.Value;
            }

            // 7. Image Upload
            if (model.ProfilePictureUrl != null)
            {
                var fileName = $"{Guid.NewGuid()}_{model.ProfilePictureUrl.FileName}";
                var filePath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot/uploads", fileName);
                Directory.CreateDirectory(Path.GetDirectoryName(filePath)!);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await model.ProfilePictureUrl.CopyToAsync(stream);
                }

                var publicUrl = $"/uploads/{fileName}";
                user.ProfilePictureUrl = publicUrl;
                if (student != null) student.ProfilePictureUrl = publicUrl;
            }

            if (student != null)
            {
                student.FullName = user.FullName;
                student.PhoneNumber = user.PhoneNumber;
                student.UpdatedAt = DateTime.UtcNow;
            }
            user.UpdatedAt = DateTime.UtcNow;

            // 8. Save Changes
            await _userManager.UpdateAsync(user);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Student profile updated successfully" });
        }

        // ==========================================================
        // 3. GET TEACHER PROFILE (New Logic to prevent 404/500)
        // ==========================================================
        [HttpGet("teacher")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Teacher")]
        public async Task<ActionResult<TeacherProfileDto>> GetTeacherProfile()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();

            // Fetch teacher data (Use ID, not TeacherId string, for safety)
            var teacher = await _context.Teachers
                .FirstOrDefaultAsync(t => t.Id == userId);

            // If teacher is null, try to return basic user info so the form isn't empty
            if (teacher == null)
            {
                var user = await _userManager.FindByIdAsync(userId);
                if (user == null) return NotFound("User not found.");

                return Ok(new TeacherProfileDto
                {
                    FullName = user.FullName,
                    Email = user.Email,
                    Phone = user.PhoneNumber,
                    Address = user.Address,
                    ProfilePictureUrl = user.ProfilePictureUrl
                });
            }

            return Ok(new TeacherProfileDto
            {
                FullName = teacher.FullName,
                Email = teacher.Email,
                Phone = teacher.PhoneNumber,
                Address = teacher.Address,
                ProfilePictureUrl = teacher.ProfilePictureUrl,
                Bio = teacher.Bio,
                Qualification = teacher.Qualification,
                Specialization = teacher.Specialization,
                Institute = teacher.Institute,
                ExperienceYears = teacher.ExperienceYears ?? 0,
                ResumeUrl = teacher.ResumeUrl,
                AssignedCourses = await _context.CourseTeachers
                    .Where(ct => ct.TeacherId == userId)
                    .Include(ct => ct.Course)
                        .ThenInclude(c => c.Department)
                    .Select(ct => new EduMentorBD.Application.DTOs.Courses.CourseResponseDto
                    {
                        Id = ct.Course.Id,
                        Title = ct.Course.Title,
                        Code = ct.Course.Code,
                        Status = ct.Course.Status.ToString(),
                        DepartmentName = ct.Course.Department != null ? ct.Course.Department.Name : "N/A"
                    })
                    .ToListAsync()
            });
        }

        // ==========================================================
        // 4. UPDATE TEACHER PROFILE (Fixes 500 Error)
        // ==========================================================
        [HttpPut("teacher")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> UpdateTeacherProfile([FromForm] TeacherUpdateDto model)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();

            // 1. Get Base User
            var user = await _userManager.FindByIdAsync(userId);
            if (user == null) return NotFound("User account not found");

            // 2. Get Teacher Record
            var teacher = await _context.Teachers.FirstOrDefaultAsync(t => t.Id == userId);

            // ✅ CRITICAL FIX: Create if missing to prevent 500 Error
            if (teacher == null)
            {
                teacher = new Teacher
                {
                    Id = userId, // Link to ASPNETUSERS
                    TeacherId = userId, // Or generate your custom ID here
                    CreatedAt = DateTime.UtcNow,
                    IsActive = true
                };
                _context.Teachers.Add(teacher);
            }

            // 3. Update Main User Identity
            if (!string.IsNullOrEmpty(model.FullName)) user.FullName = model.FullName;
            if (!string.IsNullOrEmpty(model.Phone)) user.PhoneNumber = model.Phone;

            // 4. Update Teacher Fields (on ApplicationUser)
            user.Address = model.Address ?? user.Address;
            user.Bio = model.Bio ?? user.Bio;
            user.Qualification = model.Qualification ?? user.Qualification;
            user.Specialization = model.Specialization ?? user.Specialization;
            user.Institute = model.Institute ?? user.Institute;
            if (model.ExperienceYears > 0) user.ExperienceYears = model.ExperienceYears;

            // 5. Handle Images
            if (model.ProfilePicture != null)
            {
                var fileName = $"img_{Guid.NewGuid()}_{model.ProfilePicture.FileName}";
                var filePath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot/uploads", fileName);
                Directory.CreateDirectory(Path.GetDirectoryName(filePath)!);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await model.ProfilePicture.CopyToAsync(stream);
                }

                var publicUrl = $"/uploads/{fileName}";
                user.ProfilePictureUrl = publicUrl;
                if (teacher != null) teacher.ProfilePictureUrl = publicUrl;
            }

            // 6. Handle Resume
            if (model.ResumeFile != null)
            {
                var fileName = $"cv_{Guid.NewGuid()}_{model.ResumeFile.FileName}";
                var filePath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot/uploads", fileName);
                Directory.CreateDirectory(Path.GetDirectoryName(filePath)!);

                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await model.ResumeFile.CopyToAsync(stream);
                }
                user.ResumeUrl = $"/uploads/{fileName}";
            }

            if (teacher != null)
            {
                teacher.FullName = user.FullName;
                teacher.PhoneNumber = user.PhoneNumber;
                teacher.UpdatedAt = DateTime.UtcNow;
            }
            user.UpdatedAt = DateTime.UtcNow;

            // 7. Save
            await _userManager.UpdateAsync(user);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Teacher profile updated successfully" });
        }
    }
}