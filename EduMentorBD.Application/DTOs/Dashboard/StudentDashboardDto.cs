namespace EduMentorBD.Application.DTOs.Dashboard
{
    // Student Dashboard Response
    public class StudentDashboardDto
    {
        public StudentInfoDto StudentInfo { get; set; } = new();
        public EnrollmentStatsDto EnrollmentStats { get; set; } = new();
        public List<UpcomingExamDto> UpcomingExams { get; set; } = new();
        public List<ActivityDto> RecentActivity { get; set; } = new();
        public ExamResultsSummaryDto ExamResults { get; set; } = new();
    }

    public class StudentInfoDto
    {
        public string StudentId { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? ProfilePictureUrl { get; set; }
        public string? ClassLevel { get; set; }
        public string? Board { get; set; }
        public int? ExamYear { get; set; }
        public DateTime EnrollmentDate { get; set; }
    }

    public class EnrollmentStatsDto
    {
        public int TotalEnrolled { get; set; }
        public int CompletedCourses { get; set; }
        public int InProgressCourses { get; set; }
        public decimal AverageProgress { get; set; }
    }

    public class UpcomingExamDto
    {
        public int ExamId { get; set; }
        public string CourseTitle { get; set; } = string.Empty;
        public string ExamTitle { get; set; } = string.Empty;
        public DateTime? ScheduledDate { get; set; }
        public int TotalQuestions { get; set; }
        public bool HasAttempted { get; set; }
    }

    public class ActivityDto
    {
        public string Type { get; set; } = string.Empty; // "lesson_completed", "exam_submitted", "course_enrolled"
        public string CourseTitle { get; set; } = string.Empty;
        public string? LessonTitle { get; set; }
        public string? ExamTitle { get; set; }
        public DateTime Timestamp { get; set; }
        public string Icon { get; set; } = string.Empty;
        public string Color { get; set; } = string.Empty;
    }

    public class ExamResultsSummaryDto
    {
        public int TotalAttempts { get; set; }
        public decimal AverageScore { get; set; }
        public decimal HighestScore { get; set; }
        public decimal LowestScore { get; set; }
        public List<RecentExamAttemptDto> RecentAttempts { get; set; } = new();
    }

    public class RecentExamAttemptDto
    {
        public int AttemptId { get; set; }
        public string ExamTitle { get; set; } = string.Empty;
        public string CourseTitle { get; set; } = string.Empty;
        public decimal Score { get; set; }
        public int TotalQuestions { get; set; }
        public int CorrectAnswers { get; set; }
        public DateTime SubmittedAt { get; set; }
        public string Status { get; set; } = string.Empty; // "Passed", "Failed"
    }
}
