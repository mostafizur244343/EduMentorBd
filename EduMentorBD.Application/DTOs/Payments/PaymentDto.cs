using System;
using System.Collections.Generic;
using System.Text;

namespace EduMentorBD.Application.DTOs.Payments
{
    public class PaymentDto
    {
        public int? CourseId { get; set; }
        public decimal Amount { get; set; }
        public string PaymentMethod { get; set; } = "Bkash";
        public string? TransactionId { get; set; }
    }
}
