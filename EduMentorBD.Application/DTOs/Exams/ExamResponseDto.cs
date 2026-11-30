using System;
using System.Collections.Generic;
using System.Text;

namespace EduMentorBD.Application.DTOs.Exams
{
    public class ExamResponseDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string ExamType { get; set; } = string.Empty;
        public int Duration { get; set; }
        public DateTime? ScheduleDate { get; set; }
        public List<QuestionResponseDto> Questions { get; set; } = new();
    }
}

