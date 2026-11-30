using System.ComponentModel.DataAnnotations;

namespace EduMentorBD.Application.DTOs.Lessons
{
    public class LessonCreateDto
    {
        [Required]
        public int SectionId { get; set; } // Which chapter?

        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        public string VideoUrl { get; set; } = string.Empty; // YouTube Link
        public string Content { get; set; } = string.Empty; // Text/Notes

        public bool IsFreePreview { get; set; } = false;
        public int OrderIndex { get; set; }
    }
}