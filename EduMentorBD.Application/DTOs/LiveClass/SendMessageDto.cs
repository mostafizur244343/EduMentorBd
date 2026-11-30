using System;
using System.Collections.Generic;
using System.Text;

namespace EduMentorBD.Application.DTOs.LiveClass
{
    public class SendMessageDto
    {
        public int ChatSessionId { get; set; }
        public string Message { get; set; } = string.Empty;
    }
}
