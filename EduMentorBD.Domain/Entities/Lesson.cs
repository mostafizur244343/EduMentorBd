namespace EduMentorBD.Domain.Entities
{
    public class Lesson
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string VideoUrl { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty; // For text/notes
        public int OrderIndex { get; set; } // To order lessons inside a chapter
        public bool IsFreePreview { get; set; } = false; // Important for marketing
        public int SectionId { get; set; }
        public virtual CourseSection? Section { get; set; }
        public int CourseId { get; set; }
    }
}