using System.ComponentModel.DataAnnotations;

namespace EduMentorBD.Domain.Entities
{
    public class Department
    {
        [Key]
        public int Id { get; set; }

        [Required, MaxLength(50)]
        public string Name { get; set; } = string.Empty; // Science, Commerce, Arts

        [Required, MaxLength(10)]
        public string Code { get; set; } = string.Empty; // SCI, COM, ART

        public int? CategoryId { get; set; } // e.g., SSC, HSC

        [MaxLength(500)]
        public string? Description { get; set; }

        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        public virtual Category? Category { get; set; }
    }
}