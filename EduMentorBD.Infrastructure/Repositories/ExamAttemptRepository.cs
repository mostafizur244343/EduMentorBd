using EduMentorBD.Application.Interfaces;
using EduMentorBD.Domain.Entities;
using EduMentorBD.Persistence.Context;
using Microsoft.EntityFrameworkCore;

namespace EduMentorBD.Infrastructure.Repositories
{
    // 👇 CRITICAL: You must list the interface here!
    public class ExamAttemptRepository : GenericRepository<ExamAttempt>, IExamAttemptRepository
    {
        public ExamAttemptRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<IEnumerable<ExamAttempt>> GetStudentHistoryAsync(string studentId)
        {
            return await _context.ExamAttempts
                .Include(a => a.Exam)
                .Where(a => a.StudentId == studentId)
                .OrderByDescending(a => a.EndTime)
                .ToListAsync();
        }

        public async Task<ExamAttempt?> GetAttemptWithDetailsAsync(int attemptId, string studentId)
        {
            return await _context.ExamAttempts
                .Include(a => a.Exam)
                .Include(a => a.Details)
                .ThenInclude(d => d.Question)
                .FirstOrDefaultAsync(a => a.Id == attemptId && a.StudentId == studentId);
        }

        public async Task<IEnumerable<ExamAttempt>> GetAttemptsByExamIdAsync(int examId)
        {
            return await _context.ExamAttempts
                .Include(a => a.Exam)     // To get Total Marks
                .Include(a => a.Student)  // To get Name/Email
                .Where(a => a.ExamId == examId)
                .OrderByDescending(a => a.TotalObtainedMarks) // Highest score first!
                .ToListAsync();
        }
    }
}