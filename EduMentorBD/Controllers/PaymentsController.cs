using EduMentorBD.Application.Interfaces;
using EduMentorBD.Domain.Entities;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using EduMentorBD.Application.DTOs.Payments;

[Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
[Route("api/[controller]")]
[ApiController]
public class PaymentsController : ControllerBase
{
    private readonly IUnitOfWork _unitOfWork;
    public PaymentsController(IUnitOfWork unitOfWork) => _unitOfWork = unitOfWork;

    [HttpPost]
    public async Task<IActionResult> ProcessPayment([FromBody] PaymentDto dto)
    {
        var studentId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (studentId == null) return Unauthorized();

        if (dto.CourseId == null)
            return BadRequest("Course ID is required");

        var course= await _unitOfWork.Courses.GetByIdAsync(dto.CourseId.Value);

        if (course == null) return NotFound("Course not found.");

        // 2. Validation: Is the student ALREADY enrolled?
        var existingEnrollment = await _unitOfWork.Enrollments.FindAsync(e=>e.StudentId == studentId && e.CourseId==dto.CourseId);

        if (existingEnrollment.Any())
        {
            return BadRequest("You have already purchase this course");
        }

        var payment = new Payment
        {
            StudentId = studentId,
            Amount = dto.Amount,
            TransactionId = dto.TransactionId ?? $"TRX-{Guid.NewGuid().ToString().Substring(0, 8)}",
            PaymentMethod = dto.PaymentMethod,
            CourseId = dto.CourseId,
            Status = "Completed",// Simplified for demo
            PaymentDate = DateTime.UtcNow,
            PaymentType="Course"

        };

        await _unitOfWork.Payments.AddAsync(payment);

        var enrollment = new Enrollment
        {
            StudentId = studentId,
            CourseId = dto.CourseId.Value,
            EnrolledAt = DateTime.UtcNow,
            IsCompleted = false
        };

        await _unitOfWork.Enrollments.AddAsync(enrollment);
        await _unitOfWork.CompleteAsync();

        return Ok(new { Message = "Payment Successful & Course Enrolled!",
            Course=course.Title,
            TransactionId = payment.TransactionId });
    }
}