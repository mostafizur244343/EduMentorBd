using System.ComponentModel.DataAnnotations;

namespace EduMentorBD.Domain.Entities
{
    public class LiveClass
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int CourseId { get; set; }

        [Required]
        public string TeacherId { get; set; } = string.Empty;

        [Required, MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [MaxLength(1000)]
        public string? Description { get; set; }

        public DateTime ScheduleTime { get; set; }
        public int Duration { get; set; } = 60; // minutes

        [MaxLength(500)]
        public string? MeetingUrl { get; set; } // Zoom/Google Meet link

        [MaxLength(50)]
        public string Status { get; set; } = "Scheduled"; // Scheduled, Ongoing, Completed

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        public virtual Course? Course { get; set; }
        public virtual Teacher? Teacher { get; set; }
        public virtual ICollection<LiveClassAttendance>? Attendances { get; set; }
    }
}