namespace EduMentorBD.Application.DTOs.Admin
{
    public class UserListDto
    {
        public string Id { get; set; } = string.Empty;
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public string? ProfilePictureUrl { get; set; }
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }

        // Teacher Specific
        public bool? IsVerified { get; set; }
        public string? Specialization { get; set; }

        // Student Specific
        public string? ClassLevel { get; set; }
        public string? Group { get; set; }
    }
}