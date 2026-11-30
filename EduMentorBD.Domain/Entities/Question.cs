using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EduMentorBD.Domain.Entities
{
    public class Question
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int ExamId { get; set; }

        [Required, MaxLength(2000)]
        public string QuestionText { get; set; } = string.Empty;

        [MaxLength(20)]
        public string QuestionType { get; set; } = "MCQ"; // MCQ, Written

        public int Marks { get; set; } = 5;

        [Column(TypeName = "nvarchar(max)")] // Store JSON for MCQ options
        public string? Options { get; set; } // ["Option A", "Option B", "Option C", "Option D"]

        [MaxLength(1000)]
        public string? CorrectAnswer { get; set; }

        public int SortOrder { get; set; } = 1;

        // Navigation
        public virtual Exam? Exam { get; set; }
    }
}