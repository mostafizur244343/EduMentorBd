using System;
using System.Collections.Generic;
using System.Text;

namespace EduMentorBD.Application.DTOs.Auth
{
    public class ForgotPasswordDto { public string Identifier { get; set; } = string.Empty; }
    public class ResetPasswordDto
    {
        public string UserId { get; set; } = string.Empty;
        public string Otp { get; set; } = string.Empty;
        public string NewPassword { get; set; } = string.Empty;
    }
}
