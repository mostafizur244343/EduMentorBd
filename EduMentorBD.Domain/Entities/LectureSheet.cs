using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text;

namespace EduMentorBD.Domain.Entities
{
    public class LectureSheet
    {
        [Key]
        public int Id { get; set; }

        // --- Foreign Keys ---
        [Required]
        public int CourseId { get; set; }

        // Navigation Property: Links back to the Course this sheet belongs to
        [ForeignKey("CourseId")]
        public virtual Course? Course { get; set; }

        // --- Content Properties ---
        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        [MaxLength(500)]
        public string? Description { get; set; }

        // Stores the path to Azure Blob Storage or local folder
        [Required]
        public string FileUrl { get; set; } = string.Empty;

        public DateTime UploadDate { get; set; } = DateTime.UtcNow;

        // Navigation Collection: Tracks who downloaded this sheet
        public virtual ICollection<DownloadLog>? DownloadLogs { get; set; }
    }
}
