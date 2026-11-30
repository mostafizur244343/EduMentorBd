namespace EduMentorBD.Application.DTOs.Courses
{
    public class CourseTeacherDto
    {
        public string Id { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string? ProfilePictureUrl { get; set; }
        public bool IsPrimary { get; set; }
    }
}
