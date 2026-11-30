using EduMentorBD.Application.DTOs.LiveClass;
using EduMentorBD.Application.Interfaces;
using EduMentorBD.Domain.Entities;
using EduMentorBD.WebAPI.Hubs;
using EduMentorBD.Persistence.Context;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace EduMentorBD.Controllers
{
    public class CreateSessionDto
    {
        public string TargetUserId { get; set; } = string.Empty;
        public string? Topic { get; set; }
    }

    [Route("api/[controller]")]
    [ApiController]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    public class ChatController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IHubContext<ChatHub> _hubContext;

        public ChatController(ApplicationDbContext context, IHubContext<ChatHub> hubContext)
        {
            _context = context;
            _hubContext = hubContext;
        }

        // 1. Get Course Teachers (for Student)
        [HttpGet("my-teachers")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Student")]
        public async Task<IActionResult> GetMyTeachers()
        {
            var studentId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (studentId == null) return Unauthorized();

            var teachers = await _context.Enrollments
                .Where(e => e.StudentId == studentId)
                .SelectMany(e => e.Course.CourseTeachers)
                .Select(ct => new
                {
                    TeacherId = ct.Teacher.Id,
                    FullName = ct.Teacher.FullName,
                    Email = ct.Teacher.Email,
                    ProfilePictureUrl = ct.Teacher.ProfilePictureUrl
                })
                .Distinct()
                .ToListAsync();

            return Ok(teachers);
        }

        // 2. Get active sessions for current user
        [HttpGet("sessions")]
        public async Task<IActionResult> GetSessions()
        {
            var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (currentUserId == null) return Unauthorized();

            var isTeacher = User.IsInRole("Teacher");

            var query = _context.ChatSessions.AsQueryable();
            if (isTeacher)
            {
                query = query.Where(s => s.TeacherId == currentUserId);
            }
            else
            {
                query = query.Where(s => s.StudentId == currentUserId);
            }

            var sessions = await query
                .OrderByDescending(s => s.StartedAt)
                .Select(s => new
                {
                    s.Id,
                    s.StudentId,
                    StudentName = s.Student != null ? s.Student.FullName : "Unknown",
                    StudentProfileUrl = s.Student != null ? s.Student.ProfilePictureUrl : null,
                    s.TeacherId,
                    TeacherName = s.Teacher != null ? s.Teacher.FullName : "Unknown",
                    TeacherProfileUrl = s.Teacher != null ? s.Teacher.ProfilePictureUrl : null,
                    s.Topic,
                    s.StartedAt,
                    s.Status
                })
                .ToListAsync();

            return Ok(sessions);
        }

        // 3. Create or retrieve an active session
        [HttpPost("session/create")]
        public async Task<IActionResult> CreateSession([FromBody] CreateSessionDto dto)
        {
            var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (currentUserId == null) return Unauthorized();

            var isTeacher = User.IsInRole("Teacher");
            string studentId = isTeacher ? dto.TargetUserId : currentUserId;
            string teacherId = isTeacher ? currentUserId : dto.TargetUserId;

            // Check if active session already exists
            var existingSession = await _context.ChatSessions
                .FirstOrDefaultAsync(s => s.StudentId == studentId && s.TeacherId == teacherId && s.Status == "Active");

            if (existingSession != null)
            {
                return Ok(existingSession);
            }

            var session = new ChatSession
            {
                StudentId = studentId,
                TeacherId = teacherId,
                Topic = dto.Topic ?? "Course Query",
                StartedAt = DateTime.UtcNow,
                Status = "Active"
            };

            _context.ChatSessions.Add(session);
            await _context.SaveChangesAsync();

            return Ok(session);
        }

        // 4. Get message history for a session
        [HttpGet("session/{sessionId}/messages")]
        public async Task<IActionResult> GetMessages(int sessionId)
        {
            var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (currentUserId == null) return Unauthorized();

            // Validate that the user is part of the session
            var session = await _context.ChatSessions.FindAsync(sessionId);
            if (session == null) return NotFound("Session not found");
            if (session.StudentId != currentUserId && session.TeacherId != currentUserId)
            {
                return Forbid("You are not authorized to view messages in this session");
            }

            var messages = await _context.ChatMessages
                .Where(m => m.ChatSessionId == sessionId)
                .OrderBy(m => m.SentAt)
                .Select(m => new
                {
                    m.Id,
                    m.ChatSessionId,
                    m.SenderId,
                    m.Message,
                    m.SentAt,
                    m.IsRead
                })
                .ToListAsync();

            return Ok(messages);
        }

        // 5. Send message
        [HttpPost("send")]
        public async Task<IActionResult> SendMessage(SendMessageDto dto)
        {
            var senderId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (senderId == null) return Unauthorized();

            var session = await _context.ChatSessions.FindAsync(dto.ChatSessionId);
            if (session == null) return NotFound("Session not found");

            var message = new ChatMessage
            {
                ChatSessionId = dto.ChatSessionId,
                SenderId = senderId,
                Message = dto.Message,
                SentAt = DateTime.UtcNow
            };

            _context.ChatMessages.Add(message);
            await _context.SaveChangesAsync();

            // Broadcast to the SignalR hub group (Correct spelling: "ReceiveMessage")
            await _hubContext.Clients.Group(dto.ChatSessionId.ToString()).SendAsync("ReceiveMessage", senderId, dto.Message);

            return Ok();
        }
    }
}
