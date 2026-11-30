using EduMentorBD.Application.DTOs.Dashboard;
using EduMentorBD.Application.Interfaces;
using EduMentorBD.Domain.Entities;
using EduMentorBD.Persistence.Context;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using System.Globalization;
using Microsoft.AspNetCore.Authentication.JwtBearer;

namespace EduMentorBD.WebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Teacher", AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    public class TeacherDashboardController : ControllerBase
    {
        private readonly IUnitOfWork _unitOfWork;

        public TeacherDashboardController(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        [HttpGet]
        public async Task<ActionResult<TeacherDashboardDto>> GetDashboard()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();

            // ✅ FIX: Query the 'Teachers' table explicitly to get Teacher-specific fields
            var teacher = await _unitOfWork.Teachers.GetTeacherProfileAsync(userId);

            if (teacher == null) return NotFound("Teacher profile not found.");

            // 1. Fetch Teacher's Courses with Enrollments
            var courses = await _unitOfWork.Courses.GetTeacherCoursesWithEnrollmentsAsync(userId);
            var courseList = courses.ToList();

            // 2. Calculate Basic Stats
            // Note: Ideally, Enrollments should have 'AmountPaid', but we use current Course Price for now
            var totalRevenue = courses.Sum(c => (c.Enrollments?.Count ?? 0) * (c.DiscountPrice ?? c.Price));
            var totalStudents = courses.SelectMany(c => c.Enrollments ?? Enumerable.Empty<Enrollment>()).Select(e => e.StudentId).Distinct().Count();
            var totalLessons = courses.Sum(c => c.TotalVideos);

            // 3. Prepare Response Object
            var dashboard = new TeacherDashboardDto();

            // --- A. Teacher Info (Now using the 'teacher' object) ---
            dashboard.TeacherInfo = new TeacherInfoDto
            {
                TeacherId = teacher.TeacherId, // The string ID (e.g., TCH2025...)
                FullName = teacher.FullName ?? "Instructor", // Inherited from ApplicationUser
                Email = teacher.Email ?? "",
                ProfilePictureUrl = teacher.ProfilePictureUrl,
                Qualification = teacher.Qualification, // ✅ Now works!
                Specialization = teacher.Specialization, // ✅ Now works!
                ExperienceYears = teacher.ExperienceYears ?? 0, // ✅ Now works!
                IsVerified = teacher.IsVerified,
                JoinDate = teacher.JoinDate
            };

            // --- B. Stats ---
            dashboard.Stats = new TeacherStatsDto
            {
                TotalCourses = courseList.Count,
                PublishedCourses = courseList.Count(c => c.Status == CourseStatus.Published),
                TotalStudents = totalStudents,
                TotalRevenue = totalRevenue,
                TotalLessons = totalLessons,
                AverageRating = 4.8m
            };

            // --- C. Recent Enrollments ---
            var allEnrollments = courses.SelectMany(c => (c.Enrollments ?? Enumerable.Empty<Enrollment>()).Select(e => new { Enrollment = e, CourseTitle = c.Title }))
                                        .OrderByDescending(x => x.Enrollment.EnrolledAt)
                                        .Take(5)
                                        .ToList();

            dashboard.RecentEnrollments = allEnrollments.Select(x => new RecentEnrollmentDto
            {
                EnrollmentId = x.Enrollment.Id,
                CourseTitle = x.CourseTitle,
                StudentName = x.Enrollment.Student?.FullName ?? "Student",
                StudentEmail = x.Enrollment.Student?.Email ?? "",
                EnrolledAt = x.Enrollment.EnrolledAt,
                Progress = x.Enrollment.CompletionPercentage
            }).ToList();

            // --- D. Revenue Data (Graph) ---
            var currentYear = DateTime.UtcNow.Year;
            var revenueQuery = courses.SelectMany(c => c.Enrollments ?? Enumerable.Empty<Enrollment>())
                .Where(e => e.EnrolledAt.Year == currentYear)
                .GroupBy(e => new { e.EnrolledAt.Month })
                .Select(g => new MonthlyRevenueDto
                {
                    MonthNumber = g.Key.Month,
                    Year = currentYear,
                    Revenue = g.Sum(e => e.Course.DiscountPrice ?? e.Course.Price),
                    Enrollments = g.Count()
                })
                .ToList();

            dashboard.RevenueData = new RevenueDataDto
            {
                TotalRevenue = totalRevenue,
                MonthlyRevenue = revenueQuery.Where(x => x.MonthNumber == DateTime.UtcNow.Month).Sum(x => x.Revenue),
                MonthlyBreakdown = revenueQuery.Select(r => {
                    r.Month = CultureInfo.CurrentCulture.DateTimeFormat.GetAbbreviatedMonthName(r.MonthNumber);
                    return r;
                }).OrderBy(x => x.MonthNumber).ToList()
            };

            // --- E. Course Analytics ---
            dashboard.CourseAnalytics = courses.Select(c =>
            {
                var enrollments = c.Enrollments ?? Enumerable.Empty<Enrollment>();
                return new CourseAnalyticsDto
                {
                    CourseId = c.Id,
                    CourseTitle = c.Title,
                    ThumbnailUrl = c.ThumbnailUrl,
                    EnrolledStudents = enrollments.Count(),
                    Price = c.DiscountPrice ?? c.Price,
                    Revenue = enrollments.Count() * (c.DiscountPrice ?? c.Price),
                    CompletedStudents = enrollments.Count(e => e.IsCompleted),
                    AverageProgress = enrollments.Any() ? (decimal)enrollments.Average(e => e.CompletionPercentage) : 0,
                    TotalLessons = c.TotalVideos,
                    TotalExams = c.Exams?.Count ?? 0,
                    CreatedAt = c.CreatedAt
                };
            }).ToList();

            return Ok(dashboard);
        }
    }
}