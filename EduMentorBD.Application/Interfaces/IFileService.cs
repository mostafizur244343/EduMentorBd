using Microsoft.AspNetCore.Http;

namespace EduMentorBD.Application.Interfaces
{
    public interface IFileService
    {
        Task<string> SaveFileAsync(IFormFile file, string folderName);
        Task DeleteFileAsync(string fileName);
    }
}