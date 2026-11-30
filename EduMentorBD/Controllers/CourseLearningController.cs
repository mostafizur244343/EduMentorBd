using EduMentorBD.Application.DTOs.Lessons;
using EduMentorBD.Application.Interfaces;
using EduMentorBD.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using EduMentorBD.Persistence.Context;
using Microsoft.AspNetCore.Authentication.JwtBearer;

namespace EduMentorBD.WebAPI.Controllers
{
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    [Route("api/[controller]")]
    [ApiController]
    public class CourseLearningController : ControllerBase
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly ApplicationDbContext _context;

        public CourseLearningController(IUnitOfWork unitOfWork, ApplicationDbContext context)
        {
            _unitOfWork = unitOfWork;
            _context = context;
        }

        // 1. Get Curriculum (Sections + Lessons) for Course Player
        [HttpGet("curriculum/{courseId}")]
        public async Task<IActionResult> GetCurriculum(int courseId)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            
            // Security: Must be enrolled or Admin/Teacher
            var isEnrolled = await _unitOfWork.Enrollments.FindAsync(e => e.CourseId == courseId && e.StudentId == userId);
            if (!isEnrolled.Any() && !User.IsInRole("Admin") && !User.IsInRole("Teacher"))
            {
                return Forbid("You must be enrolled to view this content.");
            }

            var sections = await _context.CourseSections
                .Where(s => s.CourseId == courseId)
                .Include(s => s.Lessons.OrderBy(l => l.OrderIndex))
                .OrderBy(s => s.OrderIndex)
                .Select(s => new {
                    s.Id,
                    s.Title,
                    Lessons = s.Lessons.Select(l => new {
                        l.Id,
                        l.Title,
                        l.VideoUrl,
                        l.Content,
                        l.IsFreePreview,
                        l.OrderIndex
                    })
                })
                .ToListAsync();

            return Ok(sections);
        }

        // 2. Track Progress (Mark as Complete)
        [HttpPost("progress")]
        public async Task<IActionResult> UpdateProgress([FromBody] ProgressUpdateDto dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();

            var lesson = await _unitOfWork.Lessons.GetByIdAsync(dto.LessonId);
            if (lesson == null) return NotFound("Lesson not found");

            var progress = await _unitOfWork.LessonProgresses.FindAsync(p => p.StudentId == userId && p.LessonId == dto.LessonId);
            var lessonProgress = progress.FirstOrDefault();

            if (lessonProgress == null)
            {
                lessonProgress = new LessonProgress
                {
                    StudentId = userId,
                    LessonId = dto.LessonId,
                    IsCompleted = dto.IsCompleted,
                    CompletedAt = dto.IsCompleted ? DateTime.UtcNow : null,
                    LastAccessedAt = DateTime.UtcNow
                };
                await _unitOfWork.LessonProgresses.AddAsync(lessonProgress);
            }
            else
            {
                lessonProgress.IsCompleted = dto.IsCompleted;
                lessonProgress.CompletedAt = dto.IsCompleted ? DateTime.UtcNow : (DateTime?)null;
                lessonProgress.LastAccessedAt = DateTime.UtcNow;
            }

            await _unitOfWork.CompleteAsync();

            // After updating, calculate total course progress
            var section = await _context.CourseSections.FindAsync(lesson.SectionId);
            if (section != null)
            {
                await UpdateCourseCompletionAsync(userId, section.CourseId);
            }

            return Ok(new { message = "Progress updated", isCompleted = lessonProgress.IsCompleted });
        }

        // 3. Get Course Progress for Student
        [HttpGet("progress/{courseId}")]
        public async Task<IActionResult> GetCourseProgress(int courseId)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            
            var completedLessonIds = await _context.LessonProgresses
                .Include(p => p.Lesson)
                .ThenInclude(l => l!.Section)
                .Where(p => p.StudentId == userId && p.Lesson != null && p.Lesson.Section != null && p.Lesson.Section.CourseId == courseId && p.IsCompleted)
                .Select(p => p.LessonId)
                .ToListAsync();

            return Ok(completedLessonIds);
        }

        private async Task UpdateCourseCompletionAsync(string studentId, int courseId)
        {
            var enrollment = (await _unitOfWork.Enrollments.FindAsync(e => e.StudentId == studentId && e.CourseId == courseId)).FirstOrDefault();
            if (enrollment == null) return;

            var totalLessons = await _context.Lessons
                .Include(l => l.Section)
                .CountAsync(l => l.Section != null && l.Section.CourseId == courseId);

            var completedLessons = await _context.LessonProgresses
                .Include(p => p.Lesson)
                .ThenInclude(l => l!.Section)
                .CountAsync(p => p.StudentId == studentId && p.Lesson != null && p.Lesson.Section != null && p.Lesson.Section.CourseId == courseId && p.IsCompleted);

            if (totalLessons > 0)
            {
                // You might want to store this in the Enrollment table if you add a Progress field
                // For now, if we don't have a progress field, we just check if it's 100% to mark enrollment as completed
                if (completedLessons == totalLessons)
                {
                    enrollment.IsCompleted = true;
                    
                    // NEW: Generate Certificate if not already exists
                    var certificateExists = await _context.Certificates.AnyAsync(c => c.StudentId == studentId && c.CourseId == courseId);
                    if (!certificateExists)
                    {
                        var lastCert = await _context.Certificates.OrderByDescending(c => c.Id).FirstOrDefaultAsync();
                        int nextId = (lastCert?.Id ?? 0) + 1;
                        
                        var certificate = new Certificate
                        {
                            StudentId = studentId,
                            CourseId = courseId,
                            CertificateNumber = $"EMB-C-{1000 + nextId}", // Simple pattern
                            IssueDate = DateTime.UtcNow,
                            VerificationToken = Guid.NewGuid().ToString("N")
                        };
                        _context.Certificates.Add(certificate);
                    }

                    await _unitOfWork.CompleteAsync();
                }
            }
        }
    }

    public class ProgressUpdateDto
    {
        public int LessonId { get; set; }
        public bool IsCompleted { get; set; }
    }
}
