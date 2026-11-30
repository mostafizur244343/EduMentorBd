using Microsoft.AspNetCore.Identity;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EduMentorBD.Domain.Entities
{
    public class ApplicationUser : IdentityUser
    {
        [Required, MaxLength(100)]
        public string FullName { get; set; } = string.Empty;

        [MaxLength(500)]
        public string? ProfilePictureUrl { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
        public DateTime? LastLoginAt { get; set; }
        public bool IsActive { get; set; } = true;

        // Address for all users
        [MaxLength(200)]
        public string? Address { get; set; }

        [MaxLength(50)]
        public string? City { get; set; } = "Dhaka";

        [MaxLength(10)]
        public string? PostalCode { get; set; }

        public int? DepartmentId { get; set; }

        [ForeignKey("DepartmentId")]
        public virtual Department? Department { get; set; }

        // ====================================================
        // ✅ NEW FIELDS: STUDENT & TEACHER SPECIFIC DATA
        // ====================================================

        // Common Fields
        [MaxLength(200)]
        public string? Institute { get; set; } // General name for School/College
        
        [MaxLength(200)]
        public string? SchoolName { get; set; }
        
        [MaxLength(200)]
        public string? CollegeName { get; set; }

        [MaxLength(1000)]
        public string? Bio { get; set; }

        public DateTime? DateOfBirth { get; set; }

        // 🎓 Student Specific
        [MaxLength(50)]
        public string? ClassLevel { get; set; }

        [MaxLength(50)]
        public string? Group { get; set; }

        [MaxLength(100)]
        public string? GuardianName { get; set; }

        [MaxLength(20)]
        public string? GuardianPhone { get; set; }

        [MaxLength(50)]
        public string? Board { get; set; }
        
        public int? ExamYear { get; set; }

        // 👨‍🏫 Teacher Specific
        [MaxLength(200)]
        public string? Qualification { get; set; }

        [MaxLength(200)]
        public string? Specialization { get; set; }

        [MaxLength(100)]
        public string? Designation { get; set; }

        [MaxLength(100)]
        public string? Subject { get; set; }

        public int? ExperienceYears { get; set; }
        
        [MaxLength(500)]
        public string? ResumeUrl { get; set; }

        // ====================================================

        public ApplicationUser()
        {
            CreatedAt = DateTime.UtcNow;
            IsActive = true;
        }
    }
}