using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text;

namespace EduMentorBD.Domain.Entities
{
    public class DownloadLog
    {
        [Key]
        public int Id { get; set; }

        // --- Foreign Keys ---

        // Link to the specific file
        [Required]
        public int LectureSheetId { get; set; }

        [ForeignKey("LectureSheetId")]
        public virtual LectureSheet? LectureSheet { get; set; }

        // Link to the student who downloaded it
        // Note: StudentId is a string because it inherits from IdentityUser
        [Required]
        public string StudentId { get; set; } = string.Empty;

        [ForeignKey("StudentId")]
        public virtual Student? Student { get; set; }

        // --- Audit Data ---
        public DateTime DownloadedAt { get; set; } = DateTime.UtcNow;
    }
}
