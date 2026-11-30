using System.ComponentModel.DataAnnotations;

namespace EduMentorBD.Domain.Entities
{
    public class Category
    {
        public int Id { get; set; }

        [Required, MaxLength(100)]
        public string Name { get; set; } = string.Empty; // e.g., "SSC", "HSC", "Admission"

        [MaxLength(500)]
        public string? IconUrl { get; set; } // Optional: For showing an icon on the landing page

        public int DisplayOrder { get; set; } = 0; // To control which category appears first

        // Relationship
        public virtual ICollection<Course> Courses { get; set; } = new List<Course>();
    }
}