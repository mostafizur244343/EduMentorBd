using System;
using System.Collections.Generic;
using System.Text;

namespace EduMentorBD.Application.DTOs.Exams
{
    public class ExamSubmissionDto
    {
        public int ExamId { get; set; }
        public DateTime StartTime { get; set; }
        public Dictionary<int, string> Answers { get; set; } = new Dictionary<int, string>();
    }
}
