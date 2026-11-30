using System;
using System.Collections.Generic;
using System.Text;

namespace EduMentorBD.Application.DTOs.Auth
{
    public class RegisterSmartDto
    {
        public string FullName { get; set; } = string.Empty;
        public string UserIdentifier { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty; // "Student" or "Teacher"
    }
}
