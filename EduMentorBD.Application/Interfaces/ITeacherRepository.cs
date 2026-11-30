using EduMentorBD.Domain.Entities;

namespace EduMentorBD.Application.Interfaces
{
    public interface ITeacherRepository : IGenericRepository<Teacher>
    {
        Task<Teacher?> GetTeacherProfileAsync(string userId);
    }
}
