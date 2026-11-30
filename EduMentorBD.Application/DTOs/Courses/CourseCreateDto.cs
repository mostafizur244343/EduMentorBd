using Microsoft.AspNetCore.Http;
using System.ComponentModel.DataAnnotations;

namespace EduMentorBD.Application.DTOs.Courses
{
    public class CourseCreateDto
    {
        [Required]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Code { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        [Range(0, double.MaxValue)]
        public decimal Price { get; set; }

        // ✅ ADD THIS: Needed for "TotalRevenue" calculations in Dashboard
        public decimal? DiscountPrice { get; set; }
        public List<string> TeacherIds { get; set; } = new List<string>();
        [Required]
        public int DepartmentId { get; set; }

        // ✅ ADD THIS: If you use Categories (Science/Arts)
        public int? CategoryId { get; set; }

        // We will get this from User.FindFirstValue(ClaimTypes.NameIdentifier) in the Controller.

        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }

        public IFormFile? Thumbnail { get; set; }
    }
}