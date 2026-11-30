using EduMentorBD.Application.Interfaces;
using EduMentorBD.Domain.Entities;
using EduMentorBD.Persistence.Context;
using Microsoft.EntityFrameworkCore;

namespace EduMentorBD.Infrastructure.Repositories
{
    public class CourseRepository : GenericRepository<Course>, ICourseRepository
    {
        public CourseRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<IEnumerable<Course>> GetCoursesWithTeacherAsync()
        {
            return await _context.Courses
                .Include(c => c.CourseTeachers)
                    .ThenInclude(ct => ct.Teacher)
                .ToListAsync();
        }

        public async Task<IEnumerable<Course>> GetPopularCoursesAsync(int count)
        {
            return await _context.Courses
                .Include(c => c.CourseTeachers)
                    .ThenInclude(ct => ct.Teacher)
                .OrderByDescending(c => c.Enrollments.Count)
                .Take(count)
                .ToListAsync();
        }
        
        public async Task<IEnumerable<Course>> GetTeacherCoursesWithEnrollmentsAsync(string teacherId)
        {
            return await _context.Courses
                .Where(c => c.CourseTeachers.Any(ct => ct.TeacherId == teacherId))
                .Include(c => c.Enrollments)
                .ThenInclude(e => e.Student)
                .ToListAsync();
        }
    }
}