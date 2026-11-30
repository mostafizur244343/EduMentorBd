using AutoMapper;
using EduMentorBD.Application.Interfaces; // Verify namespace
using EduMentorBD.Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
// using EduMentorBD.Application.DTOs.Teacher; // Remove if AssignSubjectDto is gone

namespace EduMentorBD.WebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(AuthenticationSchemes = "Bearer", Roles = "Admin")]
    public class TeacherController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public TeacherController(UserManager<ApplicationUser> userManager, IUnitOfWork unitOfWork, IMapper mapper)
        {
            _userManager = userManager;
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        // 1. GET ALL TEACHERS
        [HttpGet]
        public async Task<IActionResult> GetAllTeachers()
        {
            // Gets all teachers and includes their Department details
            var teachers = await _unitOfWork.Teachers.GetAllWithIncludeAsync(null, "Department");
            return Ok(teachers);
        }

        // 2. GET COURSES BY TEACHER (Replaces the broken "Get Subjects")
        // Since Subjects are gone, we check what COURSES they are teaching.
        [HttpGet("{teacherId}/courses")]
        public async Task<IActionResult> GetTeacherCourses(string teacherId)
        {
            teacherId = teacherId.Trim();

            // 1. Verify Teacher Exists
            var teachers = await _unitOfWork.Teachers.GetAllWithIncludeAsync(t => t.Id == teacherId);
            var teacher = teachers.FirstOrDefault();

            if (teacher == null)
            {
                return NotFound($"Teacher with ID '{teacherId}' not found.");
            }

            // 2. Find Courses taught by this teacher
            // We use the Courses repository directly
            var courses = await _unitOfWork.Courses.GetAllWithIncludeAsync(c => c.CourseTeachers.Any(ct => ct.TeacherId == teacherId));

            // 3. Map to simple result
            var result = courses.Select(c => new
            {
                c.Id,
                c.Title,
                Category = c.Category, // The new Category field
                c.Price,
                // ✅ FIX: Calculate true/false based on the Enum
                IsPublished = c.Status == CourseStatus.Published,

                // Recommended: Send the text status too (Draft, Pending, Published)
                Status = c.Status.ToString()
            });

            return Ok(new
            {
                TeacherName = teacher.FullName,
                CoursesTaught = result
            });
        }

       
    }
}