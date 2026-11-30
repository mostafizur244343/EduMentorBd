using AutoMapper;
using EduMentorBD.Application.DTOs.Courses;
using EduMentorBD.Application.Interfaces;
using EduMentorBD.Domain.Entities;
using EduMentorBD.Persistence.Context;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace EduMentorBD.WebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(AuthenticationSchemes =JwtBearerDefaults.AuthenticationScheme)]
    public class CoursesController : ControllerBase
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;
        private readonly IFileService _fileService;
        private readonly ApplicationDbContext _context;

        public CoursesController(IUnitOfWork unitOfWork, IMapper mapper, IFileService fileService, ApplicationDbContext context)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
            _fileService = fileService;
            _context = context;
        }

        // ============================================================
        // 1. GET ALL COURSES (Public + Secure Hybrid)
        // ============================================================
        // GET: api/courses
        [HttpGet]
        [AllowAnonymous] // ✅ Allows Guests/Students
        public async Task<ActionResult<IEnumerable<CourseResponseDto>>> GetCourses()
        {
            var courses = await _unitOfWork.Courses.GetAllWithIncludeAsync(
                c => c.Status == CourseStatus.Published,
                "CourseTeachers.Teacher", "Department", "Category"
            );

            if (!courses.Any())
            {
                return Ok(new List<CourseResponseDto>());
            }

            var result = _mapper.Map<IEnumerable<CourseResponseDto>>(courses);
            return Ok(result);
        }

        // ============================================================
        // 1.1 GET ALL COURSES (Private - Admin Only)
        // ============================================================
        [HttpGet("admin-all")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<IEnumerable<CourseResponseDto>>> GetAdminCourses()
        {
            // Admins see EVERYTHING (Draft, Pending, Published, Rejected)
            var courses = await _unitOfWork.Courses.GetAllWithIncludeAsync(
                null, // No filter
                "CourseTeachers.Teacher", "Department", "Category"
            );

            return Ok(_mapper.Map<IEnumerable<CourseResponseDto>>(courses));
        }

        // ============================================================
        // 2. GET COURSE DETAILS (Public)
        // ============================================================
        [HttpGet("{id:int}")]
        [AllowAnonymous] // ✅ Allows Guests/Students
        public async Task<ActionResult<CourseResponseDto>> GetCourseById(int id)
        {
            var course = await _context.Courses
                .Include(c => c.CourseTeachers)
                    .ThenInclude(ct => ct.Teacher)
                .Include(c => c.Category)
                .Include(c => c.Department)
                .Include(c => c.Sections)
                    .ThenInclude(s => s.Lessons)
                .FirstOrDefaultAsync(c => c.Id == id);

            if (course == null) return NotFound();

            var dto = _mapper.Map<CourseResponseDto>(course);

            // ✅ Populate Enrolled Students only for Privileged Users (Admin/Teacher)
            if (User.Identity != null && User.Identity.IsAuthenticated)
            {
                bool isAdmin = User.IsInRole("Admin");
                var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
                bool isAssignedTeacher = course.CourseTeachers.Any(ct => ct.TeacherId == userId);

                if (isAdmin || isAssignedTeacher)
                {
                    var enrollments = await _context.Enrollments
                        .Include(e => e.Student)
                        .Where(e => e.CourseId == id)
                        .ToListAsync();

                    dto.EnrolledStudents = enrollments.Select(e => new EnrolledStudentDto
                    {
                        StudentId = e.StudentId,
                        FullName = e.Student?.FullName ?? "Unknown",
                        Email = e.Student?.Email ?? "N/A",
                        ProfilePictureUrl = e.Student?.ProfilePictureUrl,
                        EnrollmentDate = e.EnrolledAt,
                        Status = "Active"
                    }).ToList();
                }
            }

            return Ok(dto);
        }
        // ============================================================
        // 3. GET CATEGORIES (Restored)
        // ============================================================
        [HttpGet("categories")]
        [AllowAnonymous] // ✅ FIXED: Restored the missing endpoint
        public async Task<ActionResult<IEnumerable<object>>> GetCategories()
        {
            // Assuming you have a Categories table. If you have a DTO, use it.
            // If not, we return the entity directly or an anonymous object.
            var categories = await _context.Categories.ToListAsync();
            return Ok(categories);
        }

        // ============================================================
        // 4. TEACHER: GET MY COURSES
        // ============================================================
        [HttpGet("my-courses")]
        [Authorize(Roles = "Teacher")]
        public async Task<ActionResult<IEnumerable<CourseResponseDto>>> GetTeacherCourses()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var courses = await _unitOfWork.Courses.GetAllWithIncludeAsync(
                c => c.CourseTeachers.Any(ct => ct.TeacherId == userId),
                "Department", "Sections.Lessons", "CourseTeachers.Teacher"
            );
            return Ok(_mapper.Map<IEnumerable<CourseResponseDto>>(courses));
        }

        // ============================================================
        // 5. CREATE COURSE
        // ============================================================
        [HttpPost]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,Teacher")]
        public async Task<ActionResult<CourseResponseDto>> CreateCourse([FromForm] CourseCreateDto courseDto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var course = _mapper.Map<Course>(courseDto);

            if (courseDto.Thumbnail != null)
            {
                try
                {
                    course.ThumbnailUrl = await _fileService.SaveFileAsync(courseDto.Thumbnail, "courses");
                }
                catch
                {
                    return StatusCode(500, "Failed to save thumbnail.");
                }
            }

            course.CreatedAt = DateTime.UtcNow;
            course.Status = CourseStatus.Draft;
            course.StartDate = courseDto.StartDate;
            course.EndDate = courseDto.EndDate;

            // Handle Multiple Teachers
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();
            if (User.IsInRole("Teacher"))
            {
                // Teachers are automatically the primary instructor of their own course
                course.CourseTeachers.Add(new CourseTeacher { TeacherId = userId, IsPrimary = true });
            }
            else if (User.IsInRole("Admin") && courseDto.TeacherIds != null && courseDto.TeacherIds.Any())
            {
                for (int i = 0; i < courseDto.TeacherIds.Count; i++)
                {
                    course.CourseTeachers.Add(new CourseTeacher 
                    { 
                        TeacherId = courseDto.TeacherIds[i], 
                        IsPrimary = (i == 0) // First one in list is primary by default if admin assigned
                    });
                }
            }
            else if (User.IsInRole("Admin"))
            {
                // Fallback for Admin: if no teachers provided, they might want to assign later
                // But usually at least one is needed.
            }

            // Optional: If Category is not in DTO, try to get it from Department
            if (!course.CategoryId.HasValue && course.DepartmentId != 0)
            {
                var department = await _context.Departments.FindAsync(course.DepartmentId);
                if (department != null)
                {
                    course.CategoryId = department.CategoryId;
                }
            }

            await _unitOfWork.Courses.AddAsync(course);
            await _unitOfWork.CompleteAsync();

            var result = _mapper.Map<CourseResponseDto>(course);
            return CreatedAtAction(nameof(GetCourseById), new { id = result.Id }, result);
        }

        // ============================================================
        // 6. UPDATE COURSE
        // ============================================================
        [HttpPut("{id}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,Teacher")]
        public async Task<IActionResult> UpdateCourse(int id, [FromForm] CourseCreateDto courseDto)
        {
            var courseInDb = await _unitOfWork.Courses.GetByIdAsync(id);
            if (courseInDb == null) return NotFound();

            // 1. Handle Multiple Teachers (Relationship Sync)
            if (User.IsInRole("Admin") && courseDto.TeacherIds != null)
            {
                // Clear existing teachers for this course
                var existingLinks = await _context.CourseTeachers
                    .Where(ct => ct.CourseId == id)
                    .ToListAsync();
                _context.CourseTeachers.RemoveRange(existingLinks);

                // Add new ones
                for (int i = 0; i < courseDto.TeacherIds.Count; i++)
                {
                    courseInDb.CourseTeachers.Add(new CourseTeacher
                    {
                        TeacherId = courseDto.TeacherIds[i],
                        IsPrimary = (i == 0)
                    });
                }
            }
            else if (User.IsInRole("Teacher"))
            {
                var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
                bool isAssigned = await _context.CourseTeachers
                    .AnyAsync(ct => ct.CourseId == id && ct.TeacherId == userId);
                if (!isAssigned) return Forbid();
            }

            courseInDb.Title = courseDto.Title;
            courseInDb.Code = courseDto.Code;
            courseInDb.Price = courseDto.Price;
            courseInDb.Description = courseDto.Description;
            courseInDb.DepartmentId = courseDto.DepartmentId;
            courseInDb.CategoryId = courseDto.CategoryId;
            courseInDb.StartDate = courseDto.StartDate;
            courseInDb.EndDate = courseDto.EndDate;

            courseInDb.UpdatedAt = DateTime.UtcNow;

            if (courseDto.Thumbnail != null)
            {
                if (!string.IsNullOrEmpty(courseInDb.ThumbnailUrl))
                    await _fileService.DeleteFileAsync(courseInDb.ThumbnailUrl);
                    
                courseInDb.ThumbnailUrl = await _fileService.SaveFileAsync(courseDto.Thumbnail, "courses");
            }

            _unitOfWork.Courses.Update(courseInDb);
            await _unitOfWork.CompleteAsync();

            return NoContent();
        }

        // ============================================================
        // 7. DELETE COURSE
        // ============================================================
        [HttpDelete("{id}")]
        [Authorize(Roles = "Teacher,Admin")]
        public async Task<IActionResult> DeleteCourse(int id)
        {
            var course = await _unitOfWork.Courses.GetByIdAsync(id);
            if (course == null) return NotFound();

            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            // ✅ FIX: Allow if Admin
            bool isCreatorOrAssigned = await _context.CourseTeachers
                .AnyAsync(ct => ct.CourseId == id && ct.TeacherId == userId);

            if (User.IsInRole("Teacher") && !User.IsInRole("Admin") && !isCreatorOrAssigned) return Forbid();

            if (!string.IsNullOrEmpty(course.ThumbnailUrl))
                await _fileService.DeleteFileAsync(course.ThumbnailUrl);

            _unitOfWork.Courses.Delete(course);
            await _unitOfWork.CompleteAsync();

            return NoContent();
        }

        // ============================================================
        // 8. HELPERS (Departments)
        // ============================================================
        [HttpGet("departments")]
        [AllowAnonymous]
        public async Task<ActionResult<IEnumerable<DepartmentDto>>> GetDepartments()
        {
            var departments = await _context.Departments.ToListAsync();
            return Ok(_mapper.Map<IEnumerable<DepartmentDto>>(departments));
        }

        // PUT: api/courses/{id}/publish
        [HttpPut("{id}/publish")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> PublishCourse(int id)
        {
            var course = await _unitOfWork.Courses.GetByIdAsync(id);
            if (course == null) return NotFound();

            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            bool isAssigned = await _context.CourseTeachers
                .AnyAsync(ct => ct.CourseId == id && ct.TeacherId == userId);
                
            if (!isAssigned && !User.IsInRole("Admin")) return Forbid();

            // Validation: Check actual lesson count from DB
            var actualLessonCount = await _context.Lessons
                .Include(l => l.Section)
                .CountAsync(l => l.Section != null && l.Section.CourseId == id);

            if (actualLessonCount == 0)
                return BadRequest("Cannot publish an empty course. Please add at least one lesson first.");

            course.Status = CourseStatus.Pending;
            course.UpdatedAt = DateTime.UtcNow;

            // ✅ Notify all Admins that a course is pending review
            var adminUsers = await _context.Users
                .Where(u => _context.UserRoles
                    .Join(_context.Roles, ur => ur.RoleId, r => r.Id, (ur, r) => new { ur.UserId, r.Name })
                    .Any(x => x.UserId == u.Id && x.Name == "Admin"))
                .ToListAsync();

            foreach (var admin in adminUsers)
            {
                await _unitOfWork.Notifications.AddAsync(new Notification
                {
                    UserId = admin.Id,
                    Title = "New Course Pending Review",
                    Message = $"'{course.Title}' has been submitted for review.",
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow
                });
            }

            await _unitOfWork.CompleteAsync();
            return Ok(new { message = "Course submitted for admin review. You will be notified once it is approved." });
        }

        // ============================================================
        // 9. ADMIN: APPROVE/REJECT COURSE
        // ============================================================
        [HttpPost("{id}/approve")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> ApproveCourse(int id)
        {
            var course = await _unitOfWork.Courses.GetByIdAsync(id);
            if (course == null) return NotFound();

            course.Status = CourseStatus.Published;
            course.UpdatedAt = DateTime.UtcNow;

            // ✅ Notify all assigned Teachers
            var teachersToNotify = await _context.CourseTeachers
                .Where(ct => ct.CourseId == id)
                .Select(ct => ct.TeacherId)
                .ToListAsync();

            foreach (var teacherId in teachersToNotify)
            {
                await _unitOfWork.Notifications.AddAsync(new Notification
                {
                    UserId = teacherId,
                    Title = "Course Approved! 🎉",
                    Message = $"Your course '{course.Title}' has been approved and is now live!",
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow
                });
            }

            await _unitOfWork.CompleteAsync();
            return Ok(new { message = "Course published successfully." });
        }

        [HttpPost("{id}/reject")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> RejectCourse(int id, [FromBody] string remarks)
        {
            var course = await _unitOfWork.Courses.GetByIdAsync(id);
            if (course == null) return NotFound();

            course.Status = CourseStatus.Rejected;
            course.AdminRemarks = remarks;
            course.UpdatedAt = DateTime.UtcNow;

            // ✅ Notify all assigned Teachers
            var teachersToNotify = await _context.CourseTeachers
                .Where(ct => ct.CourseId == id)
                .Select(ct => ct.TeacherId)
                .ToListAsync();

            foreach (var teacherId in teachersToNotify)
            {
                await _unitOfWork.Notifications.AddAsync(new Notification
                {
                    UserId = teacherId,
                    Title = "Course Rejected",
                    Message = $"Your course '{course.Title}' was not approved. Remarks: {remarks}",
                    IsRead = false,
                    CreatedAt = DateTime.UtcNow
                });
            }

            await _unitOfWork.CompleteAsync();
            return Ok(new { message = "Course rejected and sent back to teacher." });
        }

        [HttpGet("pending")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<IEnumerable<CourseResponseDto>>> GetPendingCourses()
        {
            var courses = await _unitOfWork.Courses.GetAllWithIncludeAsync(
                c => c.Status == CourseStatus.Pending,
                "CourseTeachers.Teacher", "Department"
            );
            return Ok(_mapper.Map<IEnumerable<CourseResponseDto>>(courses));
        }
    }
}