namespace EduMentorBD.Application.DTOs.General
{
    public class DashboardSummaryDto
    {
        public int TotalStudents { get; set; }
        public int TotalTeachers { get; set; }
        public int TotalCourses { get; set; }
        public int TotalExams { get; set; }
        public int TotalAttempts { get; set; } // How many exams have been taken in total?
    }
}