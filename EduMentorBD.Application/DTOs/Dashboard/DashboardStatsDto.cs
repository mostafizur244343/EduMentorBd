using System;
using System.Collections.Generic;
using System.Text;

namespace EduMentorBD.Application.DTOs.Dashboard
{
    public class DashboardStatsDto
    {
        public int TotalStudents { get; set; }
        public int ActiveCourses { get; set; }
        public int TotalTeachers { get; set; }
    }
}
