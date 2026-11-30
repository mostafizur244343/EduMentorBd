using AutoMapper;
using EduMentorBD.Application.DTOs.LiveClass;
using EduMentorBD.Application.Interfaces;
using EduMentorBD.Domain.Entities;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace EduMentorBD.WebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class LiveClassController : ControllerBase
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public LiveClassController(IUnitOfWork unitOfWork, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        [HttpPost]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Teacher")]
        public async Task<IActionResult> ScheduleClass(LiveClassDto dto)
        {
            var teacherId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (teacherId == null) return Unauthorized();

            // We need to fetch the Teacher Profile ID based on the User ID
            // Assuming your Teacher entity uses the same Id as ApplicationUser for simplicity
            // or you have a way to lookup TeacherId.

            var liveClass = _mapper.Map<LiveClass>(dto);
            liveClass.TeacherId = teacherId; // Set current logged in teacher
            liveClass.Status = "Scheduled";

            await _unitOfWork.LiveClasses.AddAsync(liveClass);
            await _unitOfWork.CompleteAsync();

            return Ok(new { Message = "Live class scheduled" });
        }

        [HttpGet("course/{courseId}")]
        public async Task<IActionResult> GetClassesByCourse(int courseId)
        {
            // Use generic GetAsync with filter
            var classes = await _unitOfWork.LiveClasses.GetAllAsync();
            var courseClasses = classes.Where(c => c.CourseId == courseId).OrderByDescending(c => c.ScheduleTime);

            return Ok(_mapper.Map<IEnumerable<LiveClassDto>>(courseClasses));
        }

        [HttpGet("my-classes")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Student")]
        public async Task<IActionResult> GetMyLiveClasses()
        {
            var studentId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (studentId == null) return Unauthorized();

            var enrollments = await _unitOfWork.Enrollments.FindAsync(e => e.StudentId == studentId);
            var courseIds = enrollments.Select(e => e.CourseId).ToList();

            var liveClasses = await _unitOfWork.LiveClasses.GetAllWithIncludeAsync(
                c => courseIds.Contains(c.CourseId) && c.Status == "Scheduled",
                "Course"
            );

            var result = liveClasses
                .OrderBy(c => c.ScheduleTime)
                .Select(c => new
                {
                    c.Id,
                    c.CourseId,
                    CourseTitle = c.Course?.Title ?? "Unknown Course",
                    c.Title,
                    c.ScheduleTime,
                    c.Duration,
                    c.MeetingUrl,
                    c.Status
                });

            return Ok(result);
        }
    }
}