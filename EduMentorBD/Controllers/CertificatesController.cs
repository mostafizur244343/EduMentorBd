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
    public class CertificatesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public CertificatesController(ApplicationDbContext context)
        {
            _context = context;
        }

        // 1. GET: api/Certificates/my-certificates
        [HttpGet("my-certificates")]
        public async Task<IActionResult> GetMyCertificates()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();

            var certificates = await _context.Certificates
                .Where(c => c.StudentId == userId)
                .Include(c => c.Course)
                .OrderByDescending(c => c.IssueDate)
                .Select(c => new
                {
                    c.Id,
                    c.CertificateNumber,
                    c.CourseId,
                    CourseTitle = c.Course.Title,
                    c.IssueDate,
                    c.VerificationToken
                })
                .ToListAsync();

            return Ok(certificates);
        }

        // 2. GET: api/Certificates/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetCertificate(int id)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            
            var certificate = await _context.Certificates
                .Include(c => c.Course)
                .Include(c => c.Student)
                .FirstOrDefaultAsync(c => c.Id == id);

            if (certificate == null) return NotFound();

            // Only the student who owns it, or an Admin/Teacher can view private details
            if (certificate.StudentId != userId && !User.IsInRole("Admin") && !User.IsInRole("Teacher"))
            {
                return Forbid();
            }

            return Ok(new
            {
                certificate.Id,
                certificate.CertificateNumber,
                StudentName = certificate.Student.FullName,
                CourseTitle = certificate.Course.Title,
                certificate.IssueDate,
                certificate.VerificationToken
            });
        }

        // 3. GET: api/Certificates/verify/{token}
        [AllowAnonymous]
        [HttpGet("verify/{token}")]
        public async Task<IActionResult> VerifyCertificate(string token)
        {
            var certificate = await _context.Certificates
                .Include(c => c.Course)
                .Include(c => c.Student)
                .FirstOrDefaultAsync(c => c.VerificationToken == token);

            if (certificate == null)
            {
                return NotFound(new { message = "Invalid certificate or verification token." });
            }

            return Ok(new
            {
                isValid = true,
                certificate.CertificateNumber,
                StudentName = certificate.Student.FullName,
                CourseTitle = certificate.Course.Title,
                certificate.IssueDate
            });
        }
    }
}
