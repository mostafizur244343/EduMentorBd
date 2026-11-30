using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EduMentorBD.Domain.Entities
{
    public class Teacher : ApplicationUser
    {
        [Required, MaxLength(20)]
        public string TeacherId { get; set; } = GenerateTeacherId();

        [Column(TypeName = "decimal(18,2)")]
        public decimal HourlyRate { get; set; }

        public DateTime JoinDate { get; set; } = DateTime.UtcNow;
        public bool IsVerified { get; set; } = false;
        public bool IsAvailable { get; set; } = true;

        // Navigation properties
        // In Teacher.cs, UNCOMMENT these lines:
        public virtual ICollection<TeacherSubject>? TeacherSubjects { get; set; }
        public virtual ICollection<CourseTeacher> CourseTeachers { get; set; } = new List<CourseTeacher>();
        public virtual ICollection<LiveClass>? LiveClasses { get; set; }
        public virtual ICollection<ChatSession>? ChatSessions { get; set; }

        private static string GenerateTeacherId()
        {
            var year = DateTime.Now.Year;
            var random = new Random();
            return $"TCH{year}{random.Next(1000, 9999)}";
        }

        public Teacher()
        {
            JoinDate = DateTime.UtcNow;
            IsAvailable = true;
        }
    }
}