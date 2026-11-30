using System;
using System.Collections.Generic;
using System.Text;

namespace EduMentorBD.Application.DTOs.Auth
{
    public class RegisterAdminDto
    {
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string ConfirmPassword { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string Designation { get; set; } = string.Empty; // Specific to Admin
        public string City { get; set; } = string.Empty;
    }
}
