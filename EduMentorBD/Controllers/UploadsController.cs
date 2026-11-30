using EduMentorBD.Application.Interfaces;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace EduMentorBD.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    public class UploadsController : ControllerBase
    {
        private readonly IFileService _fileService;
        public UploadsController(IFileService fileService)
        {
            _fileService = fileService;
        }

        [HttpPost]
        public async Task<IActionResult> UploadFile(IFormFile file, string folderName="General")
        {
            try
            {
                var filePath=await _fileService.SaveFileAsync(file, folderName);

                var fileUrl = filePath.Replace("\\", "/");

                return Ok(new { Url = "/" + fileUrl });


            }
            catch(ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
            catch(Exception ex)
            {
                return StatusCode(500, $"Internal server error:{ex.Message}");
            }
        }
    }
}
