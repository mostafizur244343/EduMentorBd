using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EduMentorBD.Domain.Entities
{
    public class CourseSection
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty; // e.g., "Chapter 1: Introduction"

        public int OrderIndex { get; set; } // To keep chapters in order (1, 2, 3)

        // Foreign Key to Course
        public int CourseId { get; set; }
        [ForeignKey("CourseId")]
        public virtual Course? Course { get; set; }

        // A section contains many lessons
        public virtual ICollection<Lesson> Lessons { get; set; } = new List<Lesson>();
    }
}