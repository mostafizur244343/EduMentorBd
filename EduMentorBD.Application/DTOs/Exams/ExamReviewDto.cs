namespace EduMentorBD.Application.DTOs.Exams
{
    public class ExamReviewDto
    {
        public string ExamTitle { get; set; } = string.Empty;
        public DateTime SubmittedAt { get; set; }
        public int TotalScore { get; set; }
        public int ObtainedScore { get; set; }

        // The list of detailed question reviews
        public List<QuestionReviewDetailDto> Questions { get; set; } = new();
    }

    public class QuestionReviewDetailDto
    {
        public string QuestionText { get; set; } = string.Empty;
        public int Marks { get; set; }
        public List<string>? Options { get; set; }

        public string StudentAnswer { get; set; } = string.Empty;
        public string CorrectAnswer { get; set; } = string.Empty; // It is safe to show this now!

        public bool IsCorrect { get; set; }
        public string Explanation { get; set; } = string.Empty; // Optional: if you add explanations later
    }
}