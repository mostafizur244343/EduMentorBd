using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace EduMentorBD.Application.DTOs.Lessons
{
    // === SECTION DTOs (Chapters) ===
    public class SectionCreateDto
    {
        [Required]
        public int CourseId { get; set; } // Which course does this belong to?

        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        public int OrderIndex { get; set; } // 1, 2, 3...
    }

    public class SectionUpdateDto
    {
        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;
        public int OrderIndex { get; set; }
    }

    public class SectionDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public List<LessonResponseDto> Lessons { get; set; } = new(); // ✅ Must be here!
    }

    public class VideoCreateDto
    {
        [Required]
        public int SectionId { get; set; }
        [Required]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string VideoUrl { get; set; } = string.Empty;

        public double DurationSeconds { get; set; } // Helps calculate "TotalHours"
        public bool IsPreview { get; set; } = false; // "Free check" for students
        public int OrderIndex { get; set; }
    }
}
