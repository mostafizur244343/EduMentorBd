using Microsoft.AspNetCore.Http;

namespace EduMentorBD.Application.DTOs.Profile
{
    public class TeacherProfileDto
    {
        // Common
        public string? FullName { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public string? Address { get; set; }
        public string? ProfilePictureUrl { get; set; }

        // Teacher Specific
        public string? Bio { get; set; }
        public string? Qualification { get; set; }
        public string? Specialization { get; set; }
        public string? Institute { get; set; }
        public int ExperienceYears { get; set; }

        // For displaying existing CV
        public string? ResumeUrl { get; set; }

        // ✅ Assigned Courses
        public List<EduMentorBD.Application.DTOs.Courses.CourseResponseDto>? AssignedCourses { get; set; }
    }

    // Separate DTO for the Update Action to handle File Uploads
    public class TeacherUpdateDto
    {
        public string ?FullName { get; set; }
        public string? Email { get; set; }
        public string ?Phone { get; set; }
        public string ?Address { get; set; }

        public string? Bio { get; set; }
        public string? Qualification { get; set; }
        public string? Specialization { get; set; }
        public string? Institute { get; set; }
        public int ExperienceYears { get; set; }

        public IFormFile? ProfilePicture { get; set; } // New Photo
        public IFormFile? ResumeFile { get; set; }     // New CV
    }



}