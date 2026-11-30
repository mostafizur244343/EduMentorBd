using EduMentorBD.Domain.Entities;
using EduMentorBD.Persistence.Context;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace EduMentorBD.WebAPI.Controllers
{
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    [Route("api/[controller]")]
    [ApiController]
    public class ForumController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ForumController(ApplicationDbContext context)
        {
            _context = context;
        }

        // 1. GET: api/Forum/course/{courseId}
        [HttpGet("course/{courseId}")]
        public async Task<IActionResult> GetCourseQuestions(int courseId, [FromQuery] int? lessonId)
        {
            var query = _context.ForumQuestions
                .Where(q => q.CourseId == courseId);

            if (lessonId.HasValue)
            {
                query = query.Where(q => q.LessonId == lessonId.Value);
            }

            var questions = await query
                .Include(q => q.Student)
                .Include(q => q.Answers)
                    .ThenInclude(a => a.User)
                .OrderByDescending(q => q.CreatedAt)
                .Select(q => new
                {
                    q.Id,
                    q.Content,
                    q.CreatedAt,
                    q.IsResolved,
                    StudentName = q.Student.FullName,
                    ProfilePictureUrl = q.Student.ProfilePictureUrl,
                    Answers = q.Answers.OrderBy(a => a.CreatedAt).Select(a => new
                    {
                        a.Id,
                        a.Content,
                        a.CreatedAt,
                        a.IsTeacherAnswer,
                        UserName = a.User.FullName,
                        UserRole = a.IsTeacherAnswer ? "Teacher" : "Student",
                        ProfilePictureUrl = a.User.ProfilePictureUrl
                    })
                })
                .ToListAsync();

            return Ok(questions);
        }

        // 2. POST: api/Forum/ask
        [HttpPost("ask")]
        public async Task<IActionResult> AskQuestion([FromBody] QuestionDto dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();

            var question = new ForumQuestion
            {
                CourseId = dto.CourseId,
                LessonId = dto.LessonId,
                StudentId = userId,
                Content = dto.Content
            };

            _context.ForumQuestions.Add(question);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Question posted successfully.", questionId = question.Id });
        }

        // 3. POST: api/Forum/answer
        [HttpPost("answer")]
        public async Task<IActionResult> PostAnswer([FromBody] AnswerDto dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();

            var user = await _context.Users.FindAsync(userId);
            if (user == null) return NotFound();

            var isTeacher = User.IsInRole("Teacher") || User.IsInRole("Admin");

            var answer = new ForumAnswer
            {
                QuestionId = dto.QuestionId,
                UserId = userId,
                Content = dto.Content,
                IsTeacherAnswer = isTeacher
            };

            _context.ForumAnswers.Add(answer);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Answer posted successfully." });
        }
    }

    public class QuestionDto
    {
        public int CourseId { get; set; }
        public int? LessonId { get; set; }
        public string Content { get; set; } = string.Empty;
    }

    public class AnswerDto
    {
        public int QuestionId { get; set; }
        public string Content { get; set; } = string.Empty;
    }
}
