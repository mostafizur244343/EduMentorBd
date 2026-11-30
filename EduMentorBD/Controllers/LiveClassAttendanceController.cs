using EduMentorBD.Application.Interfaces;
using EduMentorBD.Domain.Entities;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

[Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
[Route("api/[controller]")]
[ApiController]
public class LiveClassAttendanceController : ControllerBase
{
    private readonly IUnitOfWork _unitOfWork;
    public LiveClassAttendanceController(IUnitOfWork unitOfWork) => _unitOfWork = unitOfWork;

    [HttpPost("join/{liveClassId}")]
    public async Task<IActionResult> JoinClass(int liveClassId)
    {
        var studentId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (studentId == null) return Unauthorized();
        var attendance = new LiveClassAttendance
        {
            LiveClassId = liveClassId,
            StudentId = studentId,
            JoinTime = DateTime.UtcNow
        };

        await _unitOfWork.LiveClassAttendances.AddAsync(attendance);
        await _unitOfWork.CompleteAsync();
        return Ok(attendance.Id);
    }
}