using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EduMentorBD.Domain.Entities
{
    public class CourseVideo
    {
        [Key]
        public int Id { get; set; }

        // ✅ ADD THIS: Link to the Section (Chapter)
        [Required]
        public int SectionId { get; set; }

        // We can keep CourseId as well for easier querying (denormalization)
        public int CourseId { get; set; }

        [Required, MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [MaxLength(2000)]
        public string? Description { get; set; }

        [Required, MaxLength(500)]
        public string VideoUrl { get; set; } = string.Empty;

        // ✅ Fix Mismatch: Controller expects 'DurationSeconds', you had 'Duration'
        public double DurationSeconds { get; set; }

        // ✅ Fix Mismatch: Controller expects 'OrderIndex', you had 'SortOrder'
        public int OrderIndex { get; set; } = 1;

        // ✅ Fix Mismatch: Controller expects 'IsPreview', you had 'IsPreviewAvailable'
        public bool IsPreview { get; set; } = false;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        [ForeignKey("SectionId")]
        public virtual CourseSection? Section { get; set; } // ✅ Add Navigation

        [ForeignKey("CourseId")]
        public virtual Course? Course { get; set; }
    }
}