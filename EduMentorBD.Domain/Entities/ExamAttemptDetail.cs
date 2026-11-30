using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EduMentorBD.Domain.Entities
{
    public class ExamAttemptDetail
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int ExamAttemptId { get; set; } // Foreign Key to the Attempt

        [Required]
        public int QuestionId { get; set; } // Foreign Key to the Question

        public string? StudentAnswer { get; set; } // What they typed/selected

        public bool IsCorrect { get; set; } // Did they get marks for this?

        // Navigation Properties
        [ForeignKey("ExamAttemptId")]
        public virtual ExamAttempt? ExamAttempt { get; set; }

        [ForeignKey("QuestionId")]
        public virtual Question? Question { get; set; }
    }
}