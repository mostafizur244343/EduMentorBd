using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace EduMentorBD.Application.DTOs.Profile
{
    public class StudentProfileDto
    {
        // Common User Info
        public string ?FullName { get; set; }
        public string? Email { get; set; }
        public string ?Phone { get; set; }
        public string ?Address { get; set; }
        public string ?City { get; set; }
        public string? ProfilePictureUrl { get; set; }

        // Student Specific
        public DateTime? DateOfBirth { get; set; }
        public string? SchoolName { get; set; }
        public string? CollegeName { get; set; }
        public string? ParentPhone { get; set; }
        public string? ParentEmail { get; set; }
        public string? GuardianName { get; set; }
        public string ?ClassLevel { get; set; } // SSC or HSC
        public string? Board { get; set; }
        public int? ExamYear { get; set; }
    }


    public class StudentUpdateDto
    {
        public string? FullName { get; set; }
        public string? Phone { get; set; }
        public string? Address { get; set; }

        // Education Info
        public string? SchoolName { get; set; }
        public string? CollegeName { get; set; }
        public string? Group { get; set; }

        [FromForm(Name = "classLevel")] // Accepts "classLevel" from frontend
        public string? ClassLevel { get; set; }

        [FromForm(Name = "board")]      // Accepts "board"
        public string? Board { get; set; }

        [FromForm(Name = "examYear")]   // Accepts "examYear"
        public int? ExamYear { get; set; }

        // Guardian Info
        // IMPORTANT: Accepts "GuardianPhone" OR "ParentPhone" from frontend
        [FromForm(Name = "GuardianPhone")]
        public string? GuardianPhoneInput { get; set; }

        public string? ParentPhone { get; set; } // Legacy support

        public string? GuardianName { get; set; }

        // Date of Birth
        [FromForm(Name = "dateOfBirth")]
        public DateTime? DateOfBirth { get; set; }

        public IFormFile? ProfilePictureUrl { get; set; }
    }
}