using System.ComponentModel.DataAnnotations;

namespace EduMentorBD.Domain.Entities
{
    public class ChatSession
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public string StudentId { get; set; } = string.Empty;

        public string? TeacherId { get; set; } // null for support chats
        public string? SupportAgentId { get; set; } // null for teacher chats

        [MaxLength(200)]
        public string? Topic { get; set; }

        public DateTime StartedAt { get; set; } = DateTime.UtcNow;
        public DateTime? EndedAt { get; set; }

        [MaxLength(20)]
        public string Status { get; set; } = "Active"; // Active, Resolved, Closed

        // Navigation
        public virtual Student? Student { get; set; }
        public virtual Teacher? Teacher { get; set; }
        public virtual ICollection<ChatMessage>? Messages { get; set; }
    }
}