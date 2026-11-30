using System.ComponentModel.DataAnnotations;

namespace EduMentorBD.Domain.Entities
{
    public class Student : ApplicationUser
    {
        [Required, MaxLength(20)]
        public string StudentId { get; set; } = GenerateStudentId();

        public DateTime EnrollmentDate { get; set; } = DateTime.UtcNow;
        public DateTime? CourseExpiryDate { get; set; }

        // Academic Path
        public int? CategoryId { get; set; }   // SSC, HSC
        // DepartmentId is inherited from ApplicationUser (same type int?, same meaning).

        // Navigation properties
        // In Student.cs, UNCOMMENT these lines:
        public virtual ICollection<Enrollment>? Enrollments { get; set; }
        public virtual ICollection<ExamAttempt>? ExamAttempts { get; set; }
        public virtual ICollection<Payment>? Payments { get; set; }
        public virtual ICollection<LiveClassAttendance>? LiveAttendances { get; set; }
        public virtual ICollection<ChatSession>? ChatSessions { get; set; }

        private static string GenerateStudentId()
        {
            var year = DateTime.Now.Year;
            var random = new Random();
            return $"STU{year}{random.Next(1000, 9999)}";
        }

        public Student()
        {
            EnrollmentDate = DateTime.UtcNow;
            ExamYear = DateTime.Now.Year + 1;
        }
    }
}