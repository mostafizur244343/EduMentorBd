using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EduMentorBD.Domain.Entities
{
    public class Payment
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public string StudentId { get; set; } = string.Empty;

        public int? CourseId { get; set; } // null for other payments

        [Required, MaxLength(50)]
        public string PaymentType { get; set; } = "Course"; // Course, Subscription, Other

        [Column(TypeName = "decimal(18,2)")]
        public decimal Amount { get; set; }

        [MaxLength(100)]
        public string? TransactionId { get; set; }

        [MaxLength(50)]
        public string PaymentMethod { get; set; } = "Bkash"; // Bkash, Nagad, Card

        [MaxLength(20)]
        public string Status { get; set; } = "Pending"; // Pending, Completed, Failed

        public DateTime PaymentDate { get; set; } = DateTime.UtcNow;

        // Navigation
        public virtual Student? Student { get; set; }
        public virtual Course? Course { get; set; }
    }
}