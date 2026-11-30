using EduMentorBD.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace EduMentorBD.Application.Interfaces
{
    public interface IExamRepository:IGenericRepository<Exam>
    {
        Task<Exam?> GetExamWithQuestionsAsync(int examId);  
    }

    public interface IExamAttemptRepository:IGenericRepository<ExamAttempt> 
    {
        Task<IEnumerable<ExamAttempt>> GetStudentHistoryAsync(string studentId);
        Task<ExamAttempt?> GetAttemptWithDetailsAsync(int attemptId, string studentId);
        Task<IEnumerable<ExamAttempt>> GetAttemptsByExamIdAsync(int examId);
    }
    
}
