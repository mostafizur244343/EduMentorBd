using System;
using System.Collections.Generic;
using System.Text;

namespace EduMentorBD.Application.DTOs.Auth
{
    public class ChangePasswordDto
    {
        public string Email { get; set; } = string.Empty; // Optional if logged in
        public string OldPassword { get; set; } = string.Empty;
        public string NewPassword { get; set; } = string.Empty;
    }
}
