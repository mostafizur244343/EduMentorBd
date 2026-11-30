using System;
using System.Collections.Generic;
using System.Text;

namespace EduMentorBD.Application.DTOs.LiveClass
{
    public class LiveClassDto
    {
        public int CourseId { get; set; }
        public string Title { get; set; } = string.Empty;
        public DateTime ScheduleTime { get; set; }
        public int Duration { get; set; }
        public string MeetingUrl { get; set; } = string.Empty;
    }
}
