namespace EduMentorBD.Application.DTOs.Dashboard
{
    // Admin Dashboard Response
    public class AdminDashboardDto
    {
        public PlatformStatsDto PlatformStats { get; set; } = new();
        public UserGrowthDataDto UserGrowth { get; set; } = new();
        public RevenueOverviewDto RevenueOverview { get; set; } = new();
        public List<RecentUserDto> RecentUsers { get; set; } = new();
        public List<TopCourseDto> TopCourses { get; set; } = new();
        public SystemHealthDto SystemHealth { get; set; } = new();
    }

    public class PlatformStatsDto
    {
        public int TotalUsers { get; set; }
        public int TotalStudents { get; set; }
        public int TotalTeachers { get; set; }
        public int TotalAdmins { get; set; }
        public int ActiveUsers { get; set; } // Logged in last 30 days
        public int TotalCourses { get; set; }
        public int PublishedCourses { get; set; }
        public int TotalEnrollments { get; set; }
        public int TotalExams { get; set; }
        public int TotalExamAttempts { get; set; }
        public decimal TotalRevenue { get; set; }
    }

    public class UserGrowthDataDto
    {
        public int NewUsersToday { get; set; }
        public int NewUsersThisWeek { get; set; }
        public int NewUsersThisMonth { get; set; }
        public decimal GrowthPercentage { get; set; }
        public List<DailyUserGrowthDto> DailyGrowth { get; set; } = new();
    }

    public class DailyUserGrowthDto
    {
        public DateTime Date { get; set; }
        public int NewStudents { get; set; }
        public int NewTeachers { get; set; }
        public int TotalNewUsers { get; set; }
    }

    public class RevenueOverviewDto
    {
        public decimal TotalRevenue { get; set; }
        public decimal TodayRevenue { get; set; }
        public decimal MonthRevenue { get; set; }
        public decimal LastMonthRevenue { get; set; }
        public decimal GrowthPercentage { get; set; }
        public List<MonthlyRevenueDto> MonthlyBreakdown { get; set; } = new();
    }

    public class RecentUserDto
    {
        public string UserId { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public string? ProfilePictureUrl { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? LastLoginAt { get; set; }
        public bool IsActive { get; set; }
    }

    public class TopCourseDto
    {
        public int CourseId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string TeacherName { get; set; } = string.Empty;
        public int EnrollmentCount { get; set; }
        public decimal Revenue { get; set; }
        public decimal AverageRating { get; set; }
        public string? ThumbnailUrl { get; set; }
    }

    public class SystemHealthDto
    {
        public string Status { get; set; } = "Healthy"; // "Healthy", "Warning", "Critical"
        public long DatabaseSizeMB { get; set; }
        public int ActiveConnections { get; set; }
        public double AverageResponseTimeMs { get; set; }
        public DateTime LastBackup { get; set; }
        public double UptimePercentage { get; set; }
    }
}
