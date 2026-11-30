using System;
using System.Collections.Generic;
using System.Text;

namespace EduMentorBD.Application.DTOs.Auth
{
    public class RegisterStudentDto
        {
            public string Email { get; set; } = string.Empty;
            public string Password { get; set; } = string.Empty;
            public string FullName { get; set; } = string.Empty;
            public string Phone { get; set; } = string.Empty;
            public DateTime DateOfBirth { get; set; }
            public string? SchoolName { get; set; }
            public string? ParentPhone { get; set; }
            public string ClassLevel { get; set; } = "SSC";
            public string? Group { get; set; }
            public string Board { get; set; } = "Dhaka";
            public int ExamYear { get; set; } = DateTime.Now.Year + 1;
    }
}
