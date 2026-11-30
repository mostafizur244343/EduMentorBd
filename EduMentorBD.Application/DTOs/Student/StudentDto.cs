using System;
using System.Collections.Generic;
using System.Text;

namespace EduMentorBD.Application.DTOs.Student
{
    public class StudentDto
    {
        public string Id { get; set; } = string.Empty; // The Identity GUID
        public string StudentId { get; set; } = string.Empty; // The generated STU-2024-XXXX ID
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? PhoneNumber { get; set; }

        // Academic Info from Student.cs
        public string? SchoolName { get; set; }
        public string? CollegeName { get; set; }
        public string ClassLevel { get; set; } = string.Empty;
        public string Board { get; set; } = string.Empty;
        public int ExamYear { get; set; }

        // Guardian Info
        public string? GuardianName { get; set; }
        public string? ParentPhone { get; set; }
        public DateTime EnrollmentDate { get; set; }
        public DateTime CreatedAt { get; set; }
        public string? Group { get; set; }
    }

}
