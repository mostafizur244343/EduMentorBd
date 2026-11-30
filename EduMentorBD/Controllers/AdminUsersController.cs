using EduMentorBD.Application.DTOs.Admin;
using EduMentorBD.Application.Interfaces;
using EduMentorBD.Domain.Entities;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EduMentorBD.Persistence.Context; // Needed to access DB Context directly for Joins

namespace EduMentorBD.WebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin")]
    public class AdminUsersController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly RoleManager<IdentityRole> _roleManager;
        private readonly ApplicationDbContext _context; // Direct access needed for mixed queries

        private const string SuperAdminEmail = "admin@test.com";

        public AdminUsersController(
            UserManager<ApplicationUser> userManager, 
            RoleManager<IdentityRole> roleManager,
            ApplicationDbContext context)
        {
            _userManager = userManager;
            _roleManager = roleManager;
            _context = context;
        }

        // ================= ✅ FIX 1: GET STUDENT DETAILS FROM CORRECT TABLE =================
        // INSIDE AdminController.cs

        [HttpGet("students/{id}")]
        public async Task<IActionResult> GetStudentById(string id)
        {
            var user = await _userManager.FindByIdAsync(id);
            if (user == null) return NotFound("User not found");

            var studentProfile = await _context.Students.FirstOrDefaultAsync(s => s.Id == id);

            return Ok(new
            {
                user.Id,
                FullName = user.FullName,
                Email = user.Email,
                PhoneNumber = user.PhoneNumber,
                ProfilePictureUrl = user.ProfilePictureUrl,
                IsActive = user.IsActive,

                ClassLevel = user.ClassLevel ?? "N/A",
                Department = user.Department?.Name ?? "N/A",
                Group = user.Group ?? "N/A",

                SchoolName = user.SchoolName ?? "N/A",
                CollegeName = user.CollegeName ?? "N/A",
                GuardianName = user.GuardianName ?? "N/A",
                GuardianPhone = user.GuardianPhone ?? "N/A",
                Address = user.Address ?? "N/A",
                Board = user.Board ?? "N/A",
                ExamYear = user.ExamYear?.ToString() ?? "N/A",

                DateOfBirth = (user.DateOfBirth.HasValue && user.DateOfBirth.Value.Year > 1900)
                    ? user.DateOfBirth.Value.ToString("yyyy-MM-dd")
                    : "N/A"
            });
        }

        // ================= ✅ FIX 2: GET TEACHER DETAILS FROM CORRECT TABLE
        [HttpGet("teachers/{id}")]
        public async Task<IActionResult> GetTeacherById(string id)
        {
            var user = await _userManager.FindByIdAsync(id);
            if (user == null) return NotFound("User not found");

            // Fetch Assigned Courses
            var assignedCourses = await _context.Courses
                .Where(c => c.CourseTeachers.Any(ct => ct.TeacherId == id))
                .Select(c => new {
                    c.Id,
                    c.Title,
                    c.Code,
                    CategoryName = c.Category != null ? c.Category.Name : "N/A",
                    c.ThumbnailUrl,
                    Status = c.Status.ToString()
                })
                .ToListAsync();

            var result = new
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                PhoneNumber = user.PhoneNumber,
                ProfilePictureUrl = user.ProfilePictureUrl,
                IsActive = user.IsActive,
                IsVerified = user.EmailConfirmed,
                CreatedAt = user.CreatedAt,
                Address = user.Address ?? "No Address",

                // 👨‍🏫 Teacher details from Unified ApplicationUser
                Specialization = user.Specialization ?? "General",
                ExperienceYears = user.ExperienceYears?.ToString() ?? "N/A",
                Qualification = user.Qualification ?? "N/A",
                ResumeUrl = user.ResumeUrl,
                
                AssignedCourses = assignedCourses
            };

            return Ok(result);
        }

        // ================= ✅ FIX 4: SYNC ACTIVE STATUS (APPROVAL) =================
        [HttpPost("toggle-status/{id}")]
        public async Task<IActionResult> ToggleUserStatus(string id)
        {
            var user = await _userManager.FindByIdAsync(id);
            if (user == null) return NotFound("User not found");

            if (user.Email == SuperAdminEmail) return StatusCode(403, "Cannot block Super Admin.");

            // 1. Toggle status on Main User
            user.IsActive = !user.IsActive;
            await _userManager.UpdateAsync(user);

            // 2. SYNC STATUS TO CHILD TABLES (Critical for persistence)
            var teacher = await _context.Teachers.FirstOrDefaultAsync(t => t.Id == id);
            if (teacher != null)
            {
                teacher.IsActive = user.IsActive;
                _context.Teachers.Update(teacher);
            }

            var student = await _context.Students.FirstOrDefaultAsync(s => s.Id == id);
            if (student != null)
            {
                student.IsActive = user.IsActive;
                _context.Students.Update(student);
            }

            await _context.SaveChangesAsync(); // Save child table changes

            return Ok(new
            {
                Message = $"User {(user.IsActive ? "Activated/Unblocked" : "Deactivated/Blocked")} successfully",
                IsActive = user.IsActive
            });
        }

        // 1. ADD THIS NEW ENDPOINT for explicit approval
        [HttpPost("verify-teacher/{id}")]
        public async Task<IActionResult> VerifyTeacher(string id)
        {
            var user = await _userManager.FindByIdAsync(id);
            if (user == null) return NotFound();

            // Force Active to true (do not toggle)
            user.IsActive = true;

            // If you have an EmailConfirmed or IsVerified field, set that too
            user.EmailConfirmed = true;

            await _userManager.UpdateAsync(user);
            return Ok(new { message = "Teacher approved successfully", isActive = true });
        }

        // ================= GET STAFF (Keep existing logic mostly, just ensure it works) =================
        [HttpGet("staff")]
        public async Task<IActionResult> GetStaffUsers()
        {
            // Get all users who are Admin OR Teacher
            var admins = await _userManager.GetUsersInRoleAsync("Admin");
            var teachers = await _userManager.GetUsersInRoleAsync("Teacher");

            var allStaff = admins.Concat(teachers).DistinctBy(u => u.Id).ToList();
            var result = new List<object>();

            foreach (var user in allStaff)
            {
                var roles = await _userManager.GetRolesAsync(user);
                result.Add(new
                {
                    user.Id,
                    user.FullName,
                    user.Email,
                    user.PhoneNumber,
                    Roles = roles, // Frontend will see ["Admin", "Teacher"]
                    PrimaryRole = roles.Contains("Admin") ? "Admin" : "Teacher",
                    user.IsActive,
                    IsSuperAdmin = user.Email == SuperAdminEmail
                });
            }
            return Ok(result);
        }
        
        // ... Keep GetAllStudents and GetAllTeachers as they were (they are fine) ...
         [HttpGet("students")]
        public async Task<IActionResult> GetAllStudents()
        {
            var students = await _userManager.GetUsersInRoleAsync("Student");
            var studentDtos = students.Select(u => new 
            { 
                u.Id, 
                u.FullName, 
                u.Email, 
                u.ProfilePictureUrl, 
                u.IsActive,
                u.Group,
                u.ClassLevel,
                u.CreatedAt
            });
            return Ok(studentDtos);
        }

        [HttpGet("teachers")]
        public async Task<IActionResult> GetTeachers()
        {
            var teachers = await _userManager.GetUsersInRoleAsync("Teacher");

            var teacherDtos = teachers.Select(user => new
            {
                Id = user.Id,
                FullName = user.FullName,
                Email = user.Email,
                ProfilePictureUrl = user.ProfilePictureUrl,
                IsActive = user.IsActive,
                IsVerified = user.EmailConfirmed,
                Specialization = user.Specialization ?? "General"
            });

            return Ok(teacherDtos);
        }
    }
}