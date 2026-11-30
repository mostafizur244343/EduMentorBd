using EduMentorBD.Application.Interfaces;
using EduMentorBD.Domain.Entities;

public interface ICourseRepository : IGenericRepository<Course>
{
    Task<IEnumerable<Course>> GetCoursesWithTeacherAsync();
    Task<IEnumerable<Course>> GetPopularCoursesAsync(int count);
    Task<IEnumerable<Course>> GetTeacherCoursesWithEnrollmentsAsync(string teacherId);
}