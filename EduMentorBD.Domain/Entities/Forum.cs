using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EduMentorBD.Domain.Entities
{
    public class ForumQuestion
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int CourseId { get; set; }

        public int? LessonId { get; set; } // Discussion can be lesson-specific or general to course

        [Required]
        public string StudentId { get; set; } = string.Empty;

        [Required]
        [MaxLength(2000)]
        public string Content { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public bool IsResolved { get; set; } = false;

        // Navigation Properties
        [ForeignKey("CourseId")]
        public virtual Course Course { get; set; } = null!;

        [ForeignKey("StudentId")]
        public virtual Student Student { get; set; } = null!;

        public virtual ICollection<ForumAnswer> Answers { get; set; } = new List<ForumAnswer>();
    }

    public class ForumAnswer
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int QuestionId { get; set; }

        [Required]
        public string UserId { get; set; } = string.Empty; // Can be Student or Teacher

        [Required]
        [MaxLength(2000)]
        public string Content { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public bool IsTeacherAnswer { get; set; } = false;

        // Navigation Properties
        [ForeignKey("QuestionId")]
        public virtual ForumQuestion Question { get; set; } = null!;

        [ForeignKey("UserId")]
        public virtual ApplicationUser User { get; set; } = null!;
    }
}
