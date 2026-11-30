using System.ComponentModel.DataAnnotations;

namespace EduMentorBD.Application.DTOs
{
    public class CreateOrderDto
    {
        [Required]
        public int CourseId { get; set; }

        [Required]
        public string SenderNumber { get; set; } = string.Empty;

        [Required]
        public string TransactionId { get; set; } = string.Empty;

        [Required]
        public string PaymentMethod { get; set; } = string.Empty; // "Bkash" or "Nagad"
    }

    public class ApproveOrderDto
    {
        public int OrderId { get; set; }
        public bool IsApproved { get; set; } // true = Approve, false = Reject
        public string? StatusReason { get; set; } // Optional reason for rejection
    }
}