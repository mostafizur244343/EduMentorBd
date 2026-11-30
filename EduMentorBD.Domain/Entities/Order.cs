using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace EduMentorBD.Domain.Entities
{
    public class Order
    {
        public int Id { get; set; }

        [Required]
        public string UserId { get; set; } = string.Empty; // The Student

        [Required]
        [MaxLength(50)]
        public string PaymentMethod { get; set; } = "Bkash"; // Bkash, Nagad, Rocket

        [Required]
        [MaxLength(50)]
        public string TransactionId { get; set; } = string.Empty; // The TrxID they type in

        [Required]
        [MaxLength(20)]
        public string SenderNumber { get; set; } = string.Empty; // The number they sent money FROM

        [Column(TypeName = "decimal(18,2)")]
        public decimal TotalAmount { get; set; }

        [MaxLength(20)]
        public string Status { get; set; } = "Pending"; // Pending, Approved, Rejected

        [MaxLength(200)]
        public string? StatusReason { get; set; } // Reason for rejection or other status notes

        public DateTime OrderDate { get; set; } = DateTime.UtcNow;

        // Navigation Properties
        [ForeignKey("UserId")]
        public virtual ApplicationUser Student { get; set; } = null!;

        // The Detail Side
        public virtual ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
    }
}