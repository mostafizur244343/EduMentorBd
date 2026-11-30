using EduMentorBD.Application.Interfaces;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using System.IO;

namespace EduMentorBD.Infrastructure.Services
{
    public class LocalFileService : IFileService
    {
        private readonly IWebHostEnvironment _environment;

        public LocalFileService(IWebHostEnvironment environment)
        {
            _environment = environment;
        }

        public async Task<string> SaveFileAsync(IFormFile file, string folderName)
        {
            if(file== null || file.Length == 0)
                throw new ArgumentException("File is null or empty", nameof(file));

            var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif", ".pdf", ".docx" };
            var fileExtension = Path.GetExtension(file.FileName).ToLowerInvariant();

            if (!allowedExtensions.Contains(fileExtension))
            {
                throw new ArgumentException($"Invalid file type. Allowed: {string.Join(", ", allowedExtensions)}");
            }
            var contentPath = _environment.WebRootPath ?? Directory.GetCurrentDirectory();
            var path = Path.Combine(contentPath, "Uploads", folderName);

            if (!Directory.Exists(path)) Directory.CreateDirectory(path);

            var fileName = $"{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
            var fullPath = Path.Combine(path, fileName);

            using var stream = new FileStream(fullPath, FileMode.Create);
            await file.CopyToAsync(stream);

            return Path.Combine("Uploads", folderName, fileName).Replace('\\', '/');
        }

        public async Task DeleteFileAsync(string fileName)
        {
            if (string.IsNullOrWhiteSpace(fileName)) return;

            var contentPath = _environment.WebRootPath ?? Directory.GetCurrentDirectory();

            var relativePath = fileName.Replace('/', Path.DirectorySeparatorChar)
                                       .Replace('\\', Path.DirectorySeparatorChar)
                                       .TrimStart(Path.DirectorySeparatorChar);

            var fullPath = Path.Combine(contentPath, relativePath);

            try
            {
                if (File.Exists(fullPath))
                {
                    await Task.Run(() => File.Delete(fullPath));
                }
            }
            catch
            {
                // swallow; consider logging with ILogger
            }
        }
    }
}