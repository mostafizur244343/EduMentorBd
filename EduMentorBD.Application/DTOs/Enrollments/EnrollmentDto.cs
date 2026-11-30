public class EnrollmentDto
{
    public int CourseId { get; set; }
}

public class StudentCourseResponseDto
{
    public int CourseId { get; set; }
    public string CourseTitle { get; set; } = string.Empty;
    public string ThumbnailUrl { get; set; } = string.Empty;
    public decimal AverageRating { get; set; }
    public int ReviewCount { get; set; }
    public DateTime EnrolledAt { get; set; }
}