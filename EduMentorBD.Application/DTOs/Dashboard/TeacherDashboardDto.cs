namespace EduMentorBD.Application.DTOs.Dashboard
{
    // Teacher Dashboard Response
    public class TeacherDashboardDto
    {
        public TeacherInfoDto TeacherInfo { get; set; } = new();
        public TeacherStatsDto Stats { get; set; } = new();
        public List<CourseAnalyticsDto> CourseAnalytics { get; set; } = new();
        public List<RecentEnrollmentDto> RecentEnrollments { get; set; } = new();
        public RevenueDataDto RevenueData { get; set; } = new();
    }

    public class TeacherInfoDto
    {
        public string TeacherId { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? ProfilePictureUrl { get; set; }
        public string? Qualification { get; set; }
        public string? Specialization { get; set; }
        public int ExperienceYears { get; set; }
        public bool IsVerified { get; set; }
        public DateTime JoinDate { get; set; }
    }

    public class TeacherStatsDto
    {
        public int TotalCourses { get; set; }
        public int PublishedCourses { get; set; }
        public int TotalStudents { get; set; }
        public int TotalLessons { get; set; }
        public decimal TotalRevenue { get; set; }
        public decimal AverageRating { get; set; }
    }

    public class CourseAnalyticsDto
    {
        public int CourseId { get; set; }
        public string CourseTitle { get; set; } = string.Empty;
        public string? ThumbnailUrl { get; set; }
        public int EnrolledStudents { get; set; }
        public int CompletedStudents { get; set; }
        public decimal AverageProgress { get; set; }
        public decimal Revenue { get; set; }
        public decimal Price { get; set; }
        public int TotalLessons { get; set; }
        public int TotalExams { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class RecentEnrollmentDto
    {
        public int EnrollmentId { get; set; }
        public string StudentName { get; set; } = string.Empty;
        public string StudentEmail { get; set; } = string.Empty;
        public string CourseTitle { get; set; } = string.Empty;
        public DateTime EnrolledAt { get; set; }
        public decimal Progress { get; set; }
    }

    public class RevenueDataDto
    {
        public decimal TotalRevenue { get; set; }
        public decimal MonthlyRevenue { get; set; }
        public decimal LastMonthRevenue { get; set; }
        public decimal GrowthPercentage { get; set; }
        public List<MonthlyRevenueDto> MonthlyBreakdown { get; set; } = new();
    }

    public class MonthlyRevenueDto
    {
        public string Month { get; set; } = string.Empty; // "Jan 2025"
        public int Year { get; set; }
        public int MonthNumber { get; set; }
        public decimal Revenue { get; set; }
        public int Enrollments { get; set; }
    }
}
