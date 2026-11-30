using System;
using System.Collections.Generic;
using System.Text;

namespace EduMentorBD.Application.DTOs.Exams
{
    public class QuestionDto
    {
        public int Id { get; set; }
        public string QuestionText { get; set; } = string.Empty;
        public string QuestionType { get; set; } = string.Empty; // "MCQ" or "Written"
        public int Marks { get; set; }
        public List<string>? Options { get; set; }
        public int SortOrder { get; set; }
        public string CorrectAnswer { get; set; } = string.Empty;
    }
}
