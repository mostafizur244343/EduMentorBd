using System;
using System.Collections.Generic;
using System.Text;

namespace EduMentorBD.Application.DTOs.Exams
{
    public class ExamHistoryDto
    {
        public int AttemptId { get; set; }
        public int ExamId { get; set; }
        public string ExamTitle { get; set; } = string.Empty;
        public int TotalMarks { get; set; }
        public int ObtainedMarks { get; set; }
        public DateTime SubmittedAt {  get; set; }
        public string Status { get; set; } = string.Empty;
    }
}
