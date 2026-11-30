using AutoMapper;
using EduMentorBD.Application.Interfaces;
using EduMentorBD.Domain.Entities;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using EduMentorBD.Persistence.Context;
using Microsoft.EntityFrameworkCore;

[Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
[Route("api/[controller]")]
[ApiController]
public class EnrollmentsController : ControllerBase
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;
    private readonly ApplicationDbContext _context;

    public EnrollmentsController(IUnitOfWork unitOfWork, IMapper mapper, ApplicationDbContext context)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
        _context = context;
    }

    [HttpPost("enroll")]
    [Authorize(Roles = "Student, Admin")]
    public async Task<IActionResult> Enroll([FromBody] EnrollmentDto enrollDto)
    {
        // Get the Student ID from the JWT Token
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (userId == null) return Unauthorized();

        // 2.Validate Course Exists
            var course = await _unitOfWork.Courses.GetByIdAsync(enrollDto.CourseId);
        if (course == null) return NotFound("Course not found.");

        // 3. Check if ALREADY Enrolled
        var existing = await _unitOfWork.Enrollments.FindAsync(e =>
            e.StudentId == userId && e.CourseId == enrollDto.CourseId);

        if (existing.Any())
        {
            return BadRequest("You are already enrolled in this course.");
        }

        var enrollment = new Enrollment
        {
            StudentId = userId,
            CourseId = enrollDto.CourseId,
            EnrolledAt = DateTime.UtcNow,
            IsCompleted = false
        };

        await _unitOfWork.Enrollments.AddAsync(enrollment);
        await _unitOfWork.CompleteAsync();

        return Ok(new { message = "Successfully enrolled!", Course=course.Title });
    }

    [HttpGet("my-courses")]
    public async Task<IActionResult> GetMyCourses()
    {
        var studentId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        // We pass "Course" to fetch the course details along with the enrollment record
        var enrollments = await _unitOfWork.Enrollments
            .GetAllWithIncludeAsync(e => e.StudentId == studentId, "Course");

        // Map to a clean DTO
        var result = enrollments.Select(e => new StudentCourseResponseDto
        {
            CourseId = e.CourseId,
            CourseTitle = e.Course?.Title ?? "Unknown",
            ThumbnailUrl = e.Course?.ThumbnailUrl ?? string.Empty,
            EnrolledAt = e.EnrolledAt
        });

        
        return Ok(result);
    }

    // GET ENROLLED STUDENTS FOR A COURSE (Teacher Only)
    [HttpGet("course/{courseId}/students")]
    [Authorize(Roles = "Teacher,Admin")]
    public async Task<IActionResult> GetCourseStudents(int courseId)
    {
        // Verify course exists
        var course = await _unitOfWork.Courses.GetByIdAsync(courseId);
        if (course == null) return NotFound("Course not found");

        // Get all enrollments for this course with student details
        var enrollments = await _unitOfWork.Enrollments
            .GetAllWithIncludeAsync(e => e.CourseId == courseId, "Student");

        // Get progress data for each student
        var studentDataList = new List<object>();

        foreach (var enrollment in enrollments)
        {
            var studentId = enrollment.StudentId;

            // Calculate progress percentage (based on lesson completion)
            var totalLessons = await _context.Lessons
                .Include(l => l.Section)
                .CountAsync(l => l.Section != null && l.Section.CourseId == courseId);

            var completedLessons = await _context.LessonProgresses
                .Include(p => p.Lesson)
                .ThenInclude(l => l!.Section)
                .CountAsync(p => p.StudentId == studentId && p.Lesson != null && p.Lesson.Section != null && p.Lesson.Section.CourseId == courseId && p.IsCompleted);

            var progressPercentage = totalLessons > 0 ? (int)((completedLessons / (double)totalLessons) * 100) : 0;

            // Get exam scores for this course
            var examAttempts = await _unitOfWork.ExamAttempts
                .GetAllWithIncludeAsync(ea => ea.StudentId == studentId && ea.Exam != null && ea.Exam.CourseId == courseId, "Exam");

            var examScores = examAttempts.Select(ea => new
            {
                ExamTitle = ea.Exam?.Title ?? "Unknown",
                Score = ea.TotalObtainedMarks ?? 0,
                TotalMarks = ea.Exam?.TotalMarks ?? 0,
                SubmittedAt = ea.EndTime
            }).ToList();

            studentDataList.Add(new
            {
                StudentId = studentId,
                StudentName = enrollment.Student?.FullName ?? "Unknown",
                StudentEmail = enrollment.Student?.Email ?? "",
                EnrolledAt = enrollment.EnrolledAt,
                ProgressPercentage = progressPercentage,
                CompletedLessons = completedLessons,
                TotalLessons = totalLessons,
                ExamScores = examScores,
                IsCompleted = enrollment.IsCompleted
            });
        }

        return Ok(studentDataList);
    }
}
