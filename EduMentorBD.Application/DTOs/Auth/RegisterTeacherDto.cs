using System.ComponentModel.DataAnnotations;

namespace EduMentorBD.Application.DTOs.Auth
{
    public class RegisterTeacherDto
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        [MinLength(6)]
        public string Password { get; set; } = string.Empty;

        [Required]
        public string FullName { get; set; } = string.Empty;

        public string? Phone { get; set; }

        public int? DepartmentId { get; set; }

        // Teacher Specific Fields
        public string? Qualification { get; set; }
        public string? Specialization { get; set; }
        public string? Institution { get; set; }
        public int ExperienceYears { get; set; }
        public decimal HourlyRate { get; set; }
    }
}