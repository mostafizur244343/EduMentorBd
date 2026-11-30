using System;
using System.Collections.Generic;
using System.Text;

namespace EduMentorBD.Application.DTOs.Lessons
{
    public class LessonUpdateDto
    {
        public string Title { get; set; } = string.Empty;
        public string VideoUrl { get; set; } = string.Empty;
    }
}
