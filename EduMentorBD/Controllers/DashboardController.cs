using EduMentorBD.Application.DTOs.Dashboard;
using EduMentorBD.Application.DTOs.General;
using EduMentorBD.Application.Interfaces;
using EduMentorBD.Domain.Entities;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace EduMentorBD.WebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    public class DashboardController : ControllerBase
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly EduMentorBD.Persistence.Context.ApplicationDbContext _context;

        public DashboardController(IUnitOfWork unitOfWork, UserManager<ApplicationUser> userManager, EduMentorBD.Persistence.Context.ApplicationDbContext context)
        {
            _unitOfWork = unitOfWork;
            _userManager = userManager;
            _context = context;
        }

        // ==================== PUBLIC STATS (FOR HOME PAGE) ====================
        [HttpGet("public-stats")]
        [AllowAnonymous]
        public async Task<IActionResult> GetPublicStats()
        {
            var studentCount = (await _userManager.GetUsersInRoleAsync("Student")).Count;
            var teacherCount = (await _userManager.GetUsersInRoleAsync("Teacher")).Count;
            var courseCount = await _unitOfWork.Courses.CountAsync(c => c.Status == CourseStatus.Published);
            var lessonCount = await _unitOfWork.Lessons.CountAsync();

            return Ok(new
            {
                Students = studentCount,
                Teachers = teacherCount,
                Courses = courseCount,
                Lessons = lessonCount
            });
        }

        // ==================== DEBUG ENDPOINT (USE THIS IF 401 PERSISTS) ====================

        // ==================== STUDENT DASHBOARD ====================
        [HttpGet("student")]
        [Authorize(Roles = "Student")]
        public async Task<ActionResult<StudentDashboardDto>> GetStudentDashboard()
        {
            var userEmail = User.FindFirstValue(ClaimTypes.Email);
            if (string.IsNullOrEmpty(userEmail)) return Unauthorized();

            var students = await _unitOfWork.Students.FindAsync(s => s.Email == userEmail);
            var student = students.FirstOrDefault();

            if (student == null) return NotFound("Student profile not found.");

            var dashboard = new StudentDashboardDto();

            dashboard.StudentInfo = new StudentInfoDto
            {
                FullName = student.FullName,
                Email = userEmail,
                StudentId = student.StudentId,
                ClassLevel = student.ClassLevel,
                Board = student.Board,
                ExamYear = student.ExamYear,
                ProfilePictureUrl = student.ProfilePictureUrl,
                EnrollmentDate = student.EnrollmentDate
            };

            var attempts = await _unitOfWork.ExamAttempts.FindAsync(a => a.StudentId == student.Id);

            dashboard.ExamResults = new ExamResultsSummaryDto
            {
                TotalAttempts = attempts.Count(),
                AverageScore = attempts.Any() ? (attempts.Average(a => a.TotalObtainedMarks) ?? 0) : 0,
                RecentAttempts = attempts.OrderByDescending(a => a.CreatedAt).Take(5).Select(a => new RecentExamAttemptDto
                {
                    AttemptId = a.Id,
                    ExamTitle = a.Exam?.Title ?? "Unknown Exam",
                    Score = a.TotalObtainedMarks ?? 0,
                    SubmittedAt = a.EndTime ?? a.CreatedAt,
                    Status = a.Status
                }).ToList()
            };

            var enrollments = await _unitOfWork.Enrollments.FindAsync(e => e.StudentId == student.Id);
            dashboard.EnrollmentStats = new EnrollmentStatsDto
            {
                TotalEnrolled = enrollments.Count(),
                CompletedCourses = enrollments.Count(e => e.IsCompleted),
                InProgressCourses = enrollments.Count(e => !e.IsCompleted),
                AverageProgress = enrollments.Any() ? enrollments.Average(e => e.CompletionPercentage) : 0
            };

            return Ok(dashboard);
        }

        // ==================== TEACHER DASHBOARD ====================
        [HttpGet("teacher")]
        [Authorize(Roles = "Teacher")]
        public async Task<ActionResult<TeacherDashboardDto>> GetTeacherDashboard()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var userEmail = User.FindFirstValue(ClaimTypes.Email);

            if (string.IsNullOrEmpty(userId)) return Unauthorized();

            var teachers = await _unitOfWork.Teachers.FindAsync(t => t.Email == userEmail);
            var teacher = teachers.FirstOrDefault();

            if (teacher == null) return NotFound("Teacher profile not found.");

            var dashboard = new TeacherDashboardDto();

            dashboard.TeacherInfo = new TeacherInfoDto
            {
                TeacherId = teacher.TeacherId,
                FullName = teacher.FullName,
                Email = teacher.Email ?? "",
                ProfilePictureUrl = teacher.ProfilePictureUrl,
                Qualification = teacher.Qualification,
                Specialization = teacher.Specialization,
                ExperienceYears = teacher.ExperienceYears ?? 0,
                IsVerified = teacher.IsVerified,
                JoinDate = teacher.JoinDate
            };

            var courses = await _unitOfWork.Courses.GetAllWithIncludeAsync(
                c => c.CourseTeachers.Any(ct => ct.TeacherId == userId || ct.TeacherId == teacher.TeacherId),
                "CourseTeachers.Teacher"
            );
            var courseList = courses.ToList();

            var courseIds = courseList.Select(c => c.Id).ToList();
            var enrollments = await _unitOfWork.Enrollments.FindAsync(e => courseIds.Contains(e.CourseId));
            var enrollmentList = enrollments.ToList();

            var totalStudents = 0;
            var totalRevenue = 0m;

            foreach (var course in courseList)
            {
                var studentCount = enrollmentList.Count(e => e.CourseId == course.Id);
                totalStudents += studentCount;
                totalRevenue += studentCount * (course.DiscountPrice ?? course.Price);
            }

            dashboard.Stats = new TeacherStatsDto
            {
                TotalCourses = courseList.Count,
                PublishedCourses = courseList.Count(c => c.Status==CourseStatus.Published),
                TotalStudents = totalStudents,
                TotalLessons = 0,
                TotalRevenue = totalRevenue,
                AverageRating = 4.8m
            };

            return Ok(dashboard);
        }

        [HttpGet("admin")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin")]
        public async Task<ActionResult<AdminDashboardDto>> GetAdminDashboard()
        {
            try
            {
                var dashboard = new AdminDashboardDto();

                // ====================================================
                // 1. PLATFORM STATS (Your Existing Logic)
                // ====================================================
                var students = await _userManager.GetUsersInRoleAsync("Student");
                var teachers = await _userManager.GetUsersInRoleAsync("Teacher");
                var admins = await _userManager.GetUsersInRoleAsync("Admin");

                var courseCount = await _unitOfWork.Courses.CountAsync();
                var enrollmentCount = await _unitOfWork.Enrollments.CountAsync();
                var examCount = await _unitOfWork.Exams.CountAsync();
                var attemptCount = await _unitOfWork.ExamAttempts.CountAsync();

                var thirtyDaysAgo = DateTime.UtcNow.AddDays(-30);
                // Explicitly type u as AppUser to prevent inference errors
                var activeUsersCount = await _userManager.Users.CountAsync((ApplicationUser u) => u.LastLoginAt >= thirtyDaysAgo);

                var allCourses = await _unitOfWork.Courses.GetAllAsync();

                // Optimized Revenue Calculation (FETCH ONCE)
                var allEnrollments = await _unitOfWork.Enrollments.GetAllAsync();
                var enrollmentsList = allEnrollments.ToList();

                var totalRevenue = 0m;
                foreach (var c in allCourses)
                {
                    var count = enrollmentsList.Count(e => e.CourseId == c.Id);
                    totalRevenue += count * (c.DiscountPrice ?? c.Price);
                }

                dashboard.PlatformStats = new PlatformStatsDto
                {
                    TotalUsers = await _userManager.Users.CountAsync(),
                    TotalStudents = students.Count,
                    TotalTeachers = teachers.Count,
                    TotalAdmins = admins.Count,
                    ActiveUsers = activeUsersCount,
                    TotalCourses = courseCount,
                    PublishedCourses = allCourses.Count(c => c.Status == CourseStatus.Published),
                    TotalEnrollments = enrollmentCount,
                    TotalExams = examCount,
                    TotalExamAttempts = attemptCount,
                    TotalRevenue = totalRevenue
                };

                // ====================================================
                // 2. RECENT USERS (THE FIX)
                // ====================================================

                // Step A: Fetch the RAW User entities first. 
                // Do NOT try to select/map them inside the query.
                var recentRawUsers = await _userManager.Users
                    .OrderByDescending((ApplicationUser u) => u.CreatedAt) // Explicit cast fixes "Delegate" error
                    .Take(5)
                    .ToListAsync();

                dashboard.RecentUsers = new List<RecentUserDto>();

                // Step B: Loop in memory to get roles safely
                foreach (var user in recentRawUsers)
                {
                    var roles = await _userManager.GetRolesAsync(user);

                    dashboard.RecentUsers.Add(new RecentUserDto
                    {
                        UserId = user.Id, // Changed from user.UserId to user.Id (standard Identity field)
                        FullName = user.FullName,
                        Email = user.Email ?? "",
                        Role = roles.FirstOrDefault() ?? "Student", // ✅ Correctly gets the role
                        ProfilePictureUrl = user.ProfilePictureUrl,
                        CreatedAt = user.CreatedAt,
                        LastLoginAt = user.LastLoginAt,
                        IsActive = user.IsActive
                    });
                }

                // ====================================================
                // 3. TOP COURSES (Your Existing Logic)
                // ====================================================
                dashboard.TopCourses = new List<TopCourseDto>();

                // Sort in memory since we already fetched 'allCourses'
                var topRawCourses = allCourses.OrderByDescending(c => c.CreatedAt).Take(5);

                foreach (var course in topRawCourses)
                {
                    var enrollments = await _unitOfWork.Enrollments.FindAsync(e => e.CourseId == course.Id);
                    var count = enrollments.Count();

                    // Handle teacher lookup safely
                    var primaryTeacher = await _context.CourseTeachers
                        .Include(ct => ct.Teacher)
                        .Where(ct => ct.CourseId == course.Id && ct.IsPrimary)
                        .Select(ct => ct.Teacher)
                        .FirstOrDefaultAsync();

                    if (primaryTeacher == null)
                    {
                        primaryTeacher = await _context.CourseTeachers
                            .Include(ct => ct.Teacher)
                            .Where(ct => ct.CourseId == course.Id)
                            .Select(ct => ct.Teacher)
                            .FirstOrDefaultAsync();
                    }

                    dashboard.TopCourses.Add(new TopCourseDto
                    {
                        CourseId = course.Id,
                        Title = course.Title,
                        TeacherName = primaryTeacher?.FullName ?? "Unknown",
                        EnrollmentCount = count,
                        Revenue = count * (course.DiscountPrice ?? course.Price),
                        AverageRating = 4.5m, // Hardcoded as per your example
                        ThumbnailUrl = course.ThumbnailUrl
                    });
                }

                // Sort by Enrollments
                dashboard.TopCourses = dashboard.TopCourses.OrderByDescending(c => c.EnrollmentCount).ToList();

                // ====================================================
                // 4. SYSTEM HEALTH
                // ====================================================
                dashboard.SystemHealth = new SystemHealthDto
                {
                    Status = "Healthy",
                    UptimePercentage = 99.99
                };

                return Ok(dashboard);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"🔥🔥 DASHBOARD ERROR: {ex.Message}");
                return StatusCode(500, "Internal Server Error: " + ex.Message);
            }
        }
        // ==================== LEGACY SUMMARY ENDPOINT ====================
        [HttpGet("summary")]
        [Authorize(Roles = "Admin,Teacher")]
        public async Task<ActionResult<DashboardSummaryDto>> GetSummary()
        {
            var courseCount = await _unitOfWork.Courses.CountAsync();
            var examCount = await _unitOfWork.Exams.CountAsync();
            var attemptCount = await _unitOfWork.ExamAttempts.CountAsync();

            var students = await _userManager.GetUsersInRoleAsync("Student");
            var teachers = await _userManager.GetUsersInRoleAsync("Teacher");

            var summary = new DashboardSummaryDto
            {
                TotalCourses = courseCount,
                TotalExams = examCount,
                TotalAttempts = attemptCount,
                TotalStudents = students.Count,
                TotalTeachers = teachers.Count
            };

            return Ok(summary);
        }
    }
}