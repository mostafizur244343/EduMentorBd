using EduMentorBD.Application.Interfaces;
using EduMentorBD.Domain.Entities;
using EduMentorBD.Persistence.Context;
using Microsoft.EntityFrameworkCore;

namespace EduMentorBD.Infrastructure.Repositories
{
    public class TeacherRepository : GenericRepository<Teacher>, ITeacherRepository
    {
        public TeacherRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<Teacher?> GetTeacherProfileAsync(string userId)
        {
            return await _context.Teachers
                .FirstOrDefaultAsync(t => t.Id == userId);
        }
    }
}
