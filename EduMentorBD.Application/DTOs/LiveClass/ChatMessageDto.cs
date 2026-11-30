using System;
using System.Collections.Generic;
using System.Text;

namespace EduMentorBD.Application.DTOs.LiveClass
{
    public class ChatMessageDto
    {
        public string SenderId { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        public DateTime SentAt { get; set; }
    }

   
}
