using System.ComponentModel.DataAnnotations;

namespace EduMentorBD.Domain.Entities
{
    public class LiveClassAttendance
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int LiveClassId { get; set; }

        [Required]
        public string StudentId { get; set; } = string.Empty;

        public DateTime JoinTime { get; set; } = DateTime.UtcNow;
        public DateTime? LeaveTime { get; set; }

        public int DurationAttended { get; set; } // minutes

        // Navigation
        public virtual LiveClass? LiveClass { get; set; }
        public virtual Student? Student { get; set; }
    }
}