using AutoMapper;
using EduMentorBD.Application.DTOs.Payments;
using EduMentorBD.Application.DTOs.Student;
using EduMentorBD.Application.Interfaces;
using EduMentorBD.Domain.Entities;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

[Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Student,Admin")]
[Route("api/[controller]")]
[ApiController]
public class StudentsController : ControllerBase
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;

    public StudentsController(IUnitOfWork unitOfWork, IMapper mapper)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
    }

    [HttpGet("profile")]
    public async Task<IActionResult> GetProfile()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        // Fetch using the string ID fix we discussed
        var students = await _unitOfWork.Students.FindAsync(s => s.Id == userId);
        var student = students.FirstOrDefault();

        if (student == null) return NotFound("Student profile not found.");

        // Map the entity to the DTO
        var studentDto = _mapper.Map<StudentDto>(student);

        return Ok(studentDto);
    }

    [HttpPut("update-profile")]
    public async Task<IActionResult> UpdateProfile([FromBody] Student studentUpdate)
    {
        // 1. Get the logged-in user's ID (this is a string)
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        // 2. FIX: Use FindAsync instead of GetByIdAsync to handle the string ID
        var students = await _unitOfWork.Students.FindAsync(s => s.Id == userId);
        var existing = students.FirstOrDefault();

        if (existing == null)
        {
            return NotFound("Student profile not found.");
        }

        // 3. Update fields from the incoming DTO/Model
        existing.SchoolName = studentUpdate.SchoolName;
        existing.GuardianPhone = studentUpdate.GuardianPhone;
        existing.CollegeName = studentUpdate.CollegeName;
        existing.GuardianName = studentUpdate.GuardianName;
        existing.ClassLevel = studentUpdate.ClassLevel;

        // 4. Persist changes
        await _unitOfWork.CompleteAsync();

        return NoContent();
    }
}