using System.ComponentModel.DataAnnotations;

namespace EduMentorBD.Domain.Entities
{
    public class TeacherSubject
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public string TeacherId { get; set; } = string.Empty;

        [Required]
        public int SubjectId { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        public virtual Teacher? Teacher { get; set; }
    }
}