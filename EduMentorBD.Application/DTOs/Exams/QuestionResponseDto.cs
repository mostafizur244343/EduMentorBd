using System;
using System.Collections.Generic;
using System.Text;

namespace EduMentorBD.Application.DTOs.Exams
{
    public class QuestionResponseDto
    {
        public int Id { get; set; }
        public string QuestionText { get; set; } = string.Empty;
        public string QuestionType { get; set; } = string.Empty;
        public int Marks { get; set; }
        public List<string> Options { get; set; } = new();
        public int SortOrder { get; set; }
    }
}
