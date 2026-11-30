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
    public class ReviewsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ReviewsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // 1. GET: api/Reviews/course/{courseId}
        [AllowAnonymous]
        [HttpGet("course/{courseId}")]
        public async Task<IActionResult> GetCourseReviews(int courseId)
        {
            var reviews = await _context.CourseReviews
                .Where(r => r.CourseId == courseId)
                .Include(r => r.Student)
                .OrderByDescending(r => r.CreatedAt)
                .Select(r => new
                {
                    r.Id,
                    r.Rating,
                    r.Comment,
                    r.CreatedAt,
                    StudentName = r.Student.FullName,
                    ProfilePictureUrl = r.Student.ProfilePictureUrl
                })
                .ToListAsync();

            return Ok(reviews);
        }

        // 2. POST: api/Reviews/submit
        [HttpPost("submit")]
        public async Task<IActionResult> SubmitReview([FromBody] ReviewDto dto)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();

            // Check if student is enrolled in the course
            var isEnrolled = await _context.Enrollments.AnyAsync(e => e.StudentId == userId && e.CourseId == dto.CourseId);
            if (!isEnrolled)
            {
                return BadRequest(new { message = "You must be enrolled in this course to leave a review." });
            }

            // Check if student already reviewed this course
            var existingReview = await _context.CourseReviews.FirstOrDefaultAsync(r => r.StudentId == userId && r.CourseId == dto.CourseId);
            
            if (existingReview != null)
            {
                // Update existing review
                existingReview.Rating = dto.Rating;
                existingReview.Comment = dto.Comment;
                existingReview.CreatedAt = DateTime.UtcNow;
            }
            else
            {
                // Create new review
                var review = new CourseReview
                {
                    CourseId = dto.CourseId,
                    StudentId = userId,
                    Rating = dto.Rating,
                    Comment = dto.Comment
                };
                _context.CourseReviews.Add(review);
            }

            await _context.SaveChangesAsync();

            // Update Course Aggregate Rating
            await UpdateCourseStats(dto.CourseId);

            return Ok(new { message = "Review submitted successfully." });
        }

        private async Task UpdateCourseStats(int courseId)
        {
            var course = await _context.Courses.FindAsync(courseId);
            if (course == null) return;

            var reviews = await _context.CourseReviews.Where(r => r.CourseId == courseId).ToListAsync();
            if (reviews.Any())
            {
                course.ReviewCount = reviews.Count;
                course.AverageRating = (decimal)reviews.Average(r => r.Rating);
            }
            else
            {
                course.ReviewCount = 0;
                course.AverageRating = 0;
            }

            await _context.SaveChangesAsync();
        }
    }

    public class ReviewDto
    {
        public int CourseId { get; set; }
        public int Rating { get; set; }
        public string? Comment { get; set; }
    }
}
