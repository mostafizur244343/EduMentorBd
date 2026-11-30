using System.ComponentModel.DataAnnotations;

namespace EduMentorBD.Domain.Entities
{
    public class ChatMessage
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int ChatSessionId { get; set; }

        [Required]
        public string SenderId { get; set; } = string.Empty; // User ID

        [MaxLength(2000)]
        public string Message { get; set; } = string.Empty;

        [MaxLength(500)]
        public string? AttachmentUrl { get; set; }

        public DateTime SentAt { get; set; } = DateTime.UtcNow;
        public bool IsRead { get; set; } = false;

        // Navigation
        public virtual ChatSession? ChatSession { get; set; }
    }
}