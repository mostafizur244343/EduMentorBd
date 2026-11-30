using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EduMentorBD.Domain.Entities
{

    public enum CourseStatus
    {
        Draft,      // Visible only to Teacher
        Pending,    // Submitted, visible to Admin
        Published,  // Visible to Students
        Rejected    // Sent back to Teacher
    }

    public class Course
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [Required]
        [MaxLength(20)]
        public string Code { get; set; } = string.Empty; // Example: SSC-PHY-2025

        [MaxLength(2000)]
        public string Description { get; set; } = string.Empty;

        // Academic Information
        public int? CategoryId { get; set; } // e.g. "SSC", "HSC"
        // Foreign Keys for Academic Structure
        public int DepartmentId { get; set; }

        // Pricing
        [Column(TypeName = "decimal(18,2)")]
        public decimal Price { get; set; } = 1000.00m;

        [Column(TypeName = "decimal(18,2)")]
        public decimal? DiscountPrice { get; set; }

        // Course Details
        public int TotalHours { get; set; } = 40;
        public int TotalVideos { get; set; } = 20;
        public int TotalLectures { get; set; } = 10;

        [MaxLength(500)]
        public string? ThumbnailUrl { get; set; }

        // Teachers (Multiple instructors per course)
        public virtual ICollection<CourseTeacher> CourseTeachers { get; set; } = new List<CourseTeacher>();

        // REPLACE 'IsPublished' with this:
        public CourseStatus Status { get; set; } = CourseStatus.Draft;
        public string? AdminRemarks { get; set; } // If rejected, why?
        public bool IsFeatured { get; set; } = false;

        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }

        // Ratings
        public decimal AverageRating { get; set; } = 0;
        public int ReviewCount { get; set; } = 0;

        // Timestamps
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }

        // ========== NAVIGATION PROPERTIES ==========

        // Academic Structure
        public virtual Department? Department { get; set; }
        [ForeignKey("CategoryId")]
        public virtual Category? Category { get; set; }

        // Teacher (REMOVED: Use CourseTeachers instead)
        // [ForeignKey("TeacherId")]
        // public virtual Teacher? Teacher { get; set; }

        // Course Content
        public virtual ICollection<CourseVideo>? Videos { get; set; }
        public virtual ICollection<CourseSection> Sections { get; set; } = new List<CourseSection>();
        // Student Relationships
        public virtual ICollection<Enrollment> Enrollments { get; set; } = new List<Enrollment>();

        // Assessment
        public virtual ICollection<Exam>? Exams { get; set; }
        public ICollection<LectureSheet> LectureSheets { get; set; } = new List<LectureSheet>();

        public Course()
        {
            CreatedAt = DateTime.UtcNow;
        }
    }
}