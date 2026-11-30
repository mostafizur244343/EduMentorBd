namespace EduMentorBD.Application.DTOs.Exams
{
    public class ExamResultSummaryDto
    {
        public int AttemptId { get; set; }
        public string StudentName { get; set; } = string.Empty;
        public string StudentEmail { get; set; } = string.Empty;
        public int Score { get; set; }
        public int TotalMarks { get; set; }
        public DateTime SubmittedAt { get; set; }
    }
}