using System;
using System.Collections.Generic;
using System.Text;

namespace EduMentorBD.Application.DTOs.Exams
{
    public class ExamCreateDto
    {
        public int CourseId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string ExamType { get; set; } = string.Empty;
        public int TotalMarks { get; set; }
        public int Duration { get; set; } // Minutes
        public DateTime? ScheduleDate { get; set; }
        public List<QuestionDto> Questions { get; set; } = new();
    }
}
