using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EduMentorBD.Domain.Entities
{
    public class Certificate
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(50)]
        public string CertificateNumber { get; set; } = string.Empty; // e.g., EMB-C-1001

        [Required]
        public string StudentId { get; set; } = string.Empty;

        [Required]
        public int CourseId { get; set; }

        public DateTime IssueDate { get; set; } = DateTime.UtcNow;

        [Required]
        public string VerificationToken { get; set; } = Guid.NewGuid().ToString("N");

        // Navigation Properties
        [ForeignKey("StudentId")]
        public virtual Student Student { get; set; } = null!;

        [ForeignKey("CourseId")]
        public virtual Course Course { get; set; } = null!;
    }
}
