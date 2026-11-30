using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EduMentorBD.Domain.Entities
{
    public class ExamAttempt
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int ExamId { get; set; }

        [Required]
        public string StudentId { get; set; } = string.Empty;

        public DateTime StartTime { get; set; } = DateTime.UtcNow;
        public DateTime? EndTime { get; set; }

        [Column(TypeName = "decimal(5,2)")]
        public decimal? TotalObtainedMarks { get; set; }

        [MaxLength(20)]
        public string Status { get; set; } = "Ongoing"; // Ongoing, Completed, Graded

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        public virtual Exam? Exam { get; set; }
        public virtual Student? Student { get; set; }
        public virtual ICollection<ExamAttemptDetail> Details { get; set; } = new List<ExamAttemptDetail>();
    }
}