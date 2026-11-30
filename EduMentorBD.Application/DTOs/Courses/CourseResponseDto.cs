using EduMentorBD.Application.DTOs.Lessons;

namespace EduMentorBD.Application.DTOs.Courses
{
    public class CourseResponseDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Code { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string? ThumbnailUrl { get; set; }
        public string? TeacherId { get; set; }
        public string? TeacherName { get; set; }
        // ✅ IMPORTANT: You must have these to send the names to Angular
        public string DepartmentName { get; set; } = string.Empty;
        public DepartmentDto? Department { get; set; } // Or generic object

        public int? CategoryId { get; set; } // ✅ Add this for Edit Mode
        public string Category { get; set; } = string.Empty;
        public int TotalLessons { get; set; }
        public List<LessonResponseDto> Lessons { get; set; } = new();
        public List<SectionDto> Sections { get; set; } = new(); // ✅ Must be here!
        public List<CourseTeacherDto> Teachers { get; set; } = new();
        public List<EnrolledStudentDto> EnrolledStudents { get; set; } = new();
        public string Status { get; set; } = string.Empty;
        public decimal AverageRating { get; set; }
        public int ReviewCount { get; set; }
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
    }

    public class EnrolledStudentDto
    {
        public string StudentId { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? ProfilePictureUrl { get; set; }
        public DateTime EnrollmentDate { get; set; }
        public string Status { get; set; } = string.Empty;
    }
}