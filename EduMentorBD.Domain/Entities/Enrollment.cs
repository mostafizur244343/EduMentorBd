using EduMentorBD.Domain.Entities;
using System.ComponentModel.DataAnnotations.Schema;

public class Enrollment
{
    public int Id { get; set; }
    public string StudentId { get; set; } = null!; // Links to Identity User
    public int CourseId { get; set; }
    public DateTime EnrolledAt { get; set; } = DateTime.UtcNow;
    public bool IsCompleted { get; set; } = false;
    
    [Column(TypeName = "decimal(5,2)")]
    public decimal CompletionPercentage { get; set; } = 0; // 0-100

    // Navigation Properties
    public Course Course { get; set; } = null!;
    public Student Student { get; set; } = null!;
}