using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EduMentorBD.Domain.Entities
{
    public class CourseTeacher
    {
        public int Id { get; set; }

        public int CourseId { get; set; }
        public virtual Course Course { get; set; } = null!;

        public string TeacherId { get; set; } = null!;
        public virtual Teacher Teacher { get; set; } = null!;

        public bool IsPrimary { get; set; } = false; // Optional: One teacher can be the "Lead"
    }
}
