using System.ComponentModel.DataAnnotations.Schema;

namespace EduMentorBD.Domain.Entities
{
    public class OrderItem
    {
        public int Id { get; set; }

        public int OrderId { get; set; } // Link to Master
        public int CourseId { get; set; } // Link to Course

        [Column(TypeName = "decimal(18,2)")]
        public decimal Price { get; set; } // Price at the moment of purchase

        // Navigation
        [ForeignKey("OrderId")]
        public virtual Order Order { get; set; } = null!;

        [ForeignKey("CourseId")]
        public virtual Course Course { get; set; } = null!;
    }
}