using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EduMentorBD.Domain.Entities
{
    public class Exam
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int CourseId { get; set; }

        [Required, MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [MaxLength(20)]
        public string ExamType { get; set; } = "ClassTest"; // ClassTest, Weekly, Monthly, FullMock

        [MaxLength(1000)]
        public string? Description { get; set; }

        public int TotalMarks { get; set; } = 100;
        public int Duration { get; set; } = 60; // minutes
        public int TotalQuestions { get; set; } = 20;

        public DateTime? ScheduleDate { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public bool IsActive { get; set; } = true;

        // Navigation
        public virtual Course? Course { get; set; }
        public virtual ICollection<Question> Questions { get; set; } = new List<Question>();
        public virtual ICollection<ExamAttempt>? ExamAttempts { get; set; }
    }
}