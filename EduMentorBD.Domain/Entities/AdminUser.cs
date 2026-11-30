using System.ComponentModel.DataAnnotations;

namespace EduMentorBD.Domain.Entities
{
    public class AdminUser : ApplicationUser
    {
        [Required, MaxLength(20)]
        public string AdminId { get; set; } = GenerateAdminId();

        [MaxLength(50)]
        public string AdminType { get; set; } = "Admin"; // SuperAdmin, Admin, Support

        [MaxLength(500)]
        public string? Permissions { get; set; } // JSON or comma separated


        private static string GenerateAdminId()
        {
            var year = DateTime.Now.Year;
            var random = new Random();
            return $"ADM{year}{random.Next(1000, 9999)}";
        }
    }
}