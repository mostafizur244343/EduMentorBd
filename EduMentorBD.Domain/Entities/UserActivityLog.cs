using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EduMentorBD.Domain.Entities
{
    public class UserActivityLog
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public string UserId { get; set; } = string.Empty;

        [ForeignKey("UserId")]
        public virtual ApplicationUser? User { get; set; }

        [Required, MaxLength(50)]
        public string ActivityType { get; set; } = string.Empty; // "login", "course_view", "lesson_complete", "exam_submit", "course_enroll"

        [MaxLength(50)]
        public string? EntityType { get; set; } // "course", "lesson", "exam", "enrollment"

        public int? EntityId { get; set; }

        [MaxLength(200)]
        public string? Description { get; set; }

        public DateTime Timestamp { get; set; } = DateTime.UtcNow;

        [MaxLength(100)]
        public string? IpAddress { get; set; }

        [MaxLength(500)]
        public string? UserAgent { get; set; }
    }
}
