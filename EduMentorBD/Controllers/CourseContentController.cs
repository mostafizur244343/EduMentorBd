using EduMentorBD.Application.DTOs.Lessons;
using EduMentorBD.Application.Interfaces;
using AutoMapper;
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
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,Teacher")]
    public class CourseContentController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;
 
        public CourseContentController(ApplicationDbContext context, IUnitOfWork unitOfWork, IMapper mapper)
        {
            _context = context;
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        // ============================================================
        // 0. LESSONS RETRIEVAL (For Students & Teachers)
        // ============================================================
        [HttpGet("lessons/course/{courseId}")]
        [Authorize] 
        public async Task<ActionResult<IEnumerable<LessonResponseDto>>> GetLessonsByCourse(int courseId)
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            bool canAccess = false;

            if (User.IsInRole("Admin") || User.IsInRole("Teacher"))
            {
                canAccess = true;
            }
            else
            {
                var enrollment = await _unitOfWork.Enrollments
                    .FindAsync(e => e.StudentId == userId && e.CourseId == courseId);

                if (enrollment.Any()) canAccess = true;
            }

            if (!canAccess)
            {
                return StatusCode(403, "Access Denied. You must purchase the course to view lessons.");
            }

            var lessons = await _context.Lessons
                .Include(l => l.Section)
                .Where(l => l.Section != null && l.Section.CourseId == courseId)
                .OrderBy(l => l.Section!.OrderIndex)
                .ThenBy(l => l.OrderIndex)
                .ToListAsync();

            return Ok(_mapper.Map<IEnumerable<LessonResponseDto>>(lessons));
        }

        // ============================================================
        // 1. SECTIONS (CHAPTERS) MANAGEMENT
        // ============================================================

        // POST: api/course-content/section
        [HttpPost("section")]
        public async Task<IActionResult> CreateSection([FromBody] SectionCreateDto dto)
        {
            // 1. Verify Ownership
            var course = await _context.Courses.FindAsync(dto.CourseId);
            if (course == null) return NotFound("Course not found");

            if (!await IsAuthorizedForCourse(course.Id)) return Forbid();

            // 2. Create Section
            var section = new CourseSection
            {
                CourseId = dto.CourseId,
                Title = dto.Title,
                OrderIndex = dto.OrderIndex
            };

            _context.CourseSections.Add(section);
            await _context.SaveChangesAsync();

            return Ok(new { section.Id, section.Title, section.OrderIndex });
        }

        // PUT: api/course-content/section/{id}
        [HttpPut("section/{id}")]
        public async Task<IActionResult> UpdateSection(int id, [FromBody] SectionUpdateDto dto)
        {
            var section = await _context.CourseSections
                .Include(s => s.Course)
                .FirstOrDefaultAsync(s => s.Id == id);

            if (section == null) return NotFound();
            if (!await IsAuthorizedForCourse(section.CourseId)) return Forbid();

            section.Title = dto.Title;
            section.OrderIndex = dto.OrderIndex;

            await _context.SaveChangesAsync();
            return Ok(new { section.Id, section.Title });
        }

        // DELETE: api/course-content/section/{id}
        [HttpDelete("section/{id}")]
        public async Task<IActionResult> DeleteSection(int id)
        {
            var section = await _context.CourseSections
                .Include(s => s.Course)
                .FirstOrDefaultAsync(s => s.Id == id);

            if (section == null) return NotFound();
            if (!await IsAuthorizedForCourse(section.CourseId)) return Forbid();

            _context.CourseSections.Remove(section);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        // ============================================================
        // 2. LESSONS (VIDEOS) MANAGEMENT
        // ============================================================

        // POST: api/course-content/lesson
        [HttpPost("lesson")]
        public async Task<IActionResult> CreateLesson([FromBody] LessonCreateDto dto)
        {
            // 1. Validate Parent Section
            var section = await _context.CourseSections
                .Include(s => s.Course)
                .FirstOrDefaultAsync(s => s.Id == dto.SectionId);

            if (section == null) return NotFound("Section (Chapter) not found");

            // 2. Security Check (Does Teacher own the course this section belongs to?)
            if (!await IsAuthorizedForCourse(section.CourseId)) return Forbid();

            // 3. Create Lesson
            var lesson = new Lesson
            {
                SectionId = dto.SectionId,
                Title = dto.Title,
                VideoUrl = dto.VideoUrl,
                Content = dto.Content,
                IsFreePreview = dto.IsFreePreview,
                OrderIndex = dto.OrderIndex
                // Note: CourseId is technically optional now if we rely on Section, 
                // but if your DB requires it, add: CourseId = section.CourseId
            };

            _context.Lessons.Add(lesson);
            await _context.SaveChangesAsync();

            return Ok(new { lesson.Id, lesson.Title, lesson.VideoUrl });
        }

        // PUT: api/course-content/lesson/{id}
        [HttpPut("lesson/{id}")]
        public async Task<IActionResult> UpdateLesson(int id, [FromBody] LessonCreateDto dto)
        {
            var lesson = await _context.Lessons
                .Include(l => l.Section)
                .ThenInclude(s => s!.Course)
                .FirstOrDefaultAsync(l => l.Id == id);

            if (lesson == null) return NotFound();
            if (lesson.Section == null) return NotFound();
            if (!await IsAuthorizedForCourse(lesson.Section.CourseId)) return Forbid();

            lesson.Title = dto.Title;
            lesson.VideoUrl = dto.VideoUrl;
            lesson.Content = dto.Content;
            lesson.IsFreePreview = dto.IsFreePreview;
            lesson.OrderIndex = dto.OrderIndex;

            await _context.SaveChangesAsync();
            return Ok(new { lesson.Id, lesson.Title });
        }

        // DELETE: api/course-content/lesson/{id}
        [HttpDelete("lesson/{id}")]
        public async Task<IActionResult> DeleteLesson(int id)
        {
            var lesson = await _context.Lessons
                .Include(l => l.Section)
                .ThenInclude(s => s!.Course)
                .FirstOrDefaultAsync(l => l.Id == id);

            if (lesson == null) return NotFound();
            if (lesson.Section == null) return NotFound();
            if (!await IsAuthorizedForCourse(lesson.Section.CourseId)) return Forbid();

            _context.Lessons.Remove(lesson);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        // ============================================================
        // HELPER: Security Check
        // ============================================================
        private async Task<bool> IsAuthorizedForCourse(int courseId)
        {
            var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var isAdmin = User.IsInRole("Admin");

            if (isAdmin) return true;

            return await _context.CourseTeachers.AnyAsync(ct => ct.CourseId == courseId && ct.TeacherId == currentUserId);
        }
    }
}