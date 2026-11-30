using EduMentorBD.Application.Interfaces;
using EduMentorBD.Domain.Entities;
using EduMentorBD.Persistence.Context;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;

namespace EduMentorBD.Infrastructure.Repositories
{
    public class ExamRepository : GenericRepository<Exam>, IExamRepository

    {
        public ExamRepository(ApplicationDbContext context) : base(context) { }

        public async Task<Exam?> GetExamWithQuestionsAsync(int examId)
        {
            return await _context.Exams
                 .Include(e => e.Questions.OrderBy(q => q.SortOrder))
                 .FirstOrDefaultAsync(e => e.Id == examId);
        }


    }

    
}
