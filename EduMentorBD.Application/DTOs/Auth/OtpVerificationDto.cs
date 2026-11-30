namespace EduMentorBD.Application.DTOs.Auth
{
    public class OtpVerificationDto
    {
        public string UserId { get; set; } = string.Empty;
        public string Otp { get; set; } = string.Empty;
    }
}
