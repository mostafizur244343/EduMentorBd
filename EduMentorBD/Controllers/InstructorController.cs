//using EduMentorBD.Application.DTOs.Courses;
//using EduMentorBD.Application.DTOs.Lessons; // Assuming VideoCreateDto is here
//using EduMentorBD.Application.Interfaces;
//using EduMentorBD.Domain.Entities;
//using Microsoft.AspNetCore.Authentication.JwtBearer;
//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Identity;
//using Microsoft.AspNetCore.Mvc;
//using System.Security.Claims;

//namespace EduMentorBD.WebAPI.Controllers
//{
//    [Route("api/[controller]")]
//    [ApiController]
//    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Teacher")]
//    public class InstructorController : ControllerBase
//    {
//        private readonly IUnitOfWork _unitOfWork;
//        private readonly UserManager<ApplicationUser> _userManager;
//        private readonly IWebHostEnvironment _env;

//        public InstructorController(
//            IUnitOfWork unitOfWork,
//            UserManager<ApplicationUser> userManager,
//            IWebHostEnvironment env)
//        {
//            _unitOfWork = unitOfWork;
//            _userManager = userManager;
//            _env = env;
//        }

//        // =========================================================
//        // 1. CREATE COURSE
//        // =========================================================
//        [HttpPost("create-course")]
//        public async Task<IActionResult> CreateCourse([FromForm] CourseCreateDto model)
//        {
//            // 1. SECURITY: Force the TeacherID from the Token, NOT the form data
//            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
//            if (userId == null) return Unauthorized();

//            // 2. Handle Thumbnail Upload
//            string? thumbnailUrl = null;
//            if (model.Thumbnail != null)
//            {
//                var fileName = $"thumb_{Guid.NewGuid()}_{model.Thumbnail.FileName}";
//                var folderPath = Path.Combine(_env.WebRootPath, "uploads/thumbnails");

//                if (!Directory.Exists(folderPath)) Directory.CreateDirectory(folderPath);

//                var filePath = Path.Combine(folderPath, fileName);
//                using (var stream = new FileStream(filePath, FileMode.Create))
//                {
//                    await model.Thumbnail.CopyToAsync(stream);
//                }
//                thumbnailUrl = $"/uploads/thumbnails/{fileName}";
//            }

//            // 3. Map DTO to Entity manually (or use AutoMapper if configured)
//            var course = new Course
//            {
//                Title = model.Title,
//                Code = model.Code,
//                Description = model.Description,
//                Price = model.Price,
//                DiscountPrice = model.DiscountPrice, // Ensure DTO has this

//                // Categories & Academic
//                Level = model.Level,
//                DepartmentId = model.DepartmentId,
//                GroupId = model.GroupId,
//                CategoryId = model.CategoryId,

//                // Ownership & Status
//                TeacherId = userId,         // ✅ Securely assigned
//                Status = CourseStatus.Draft,// ✅ Always starts as Draft

//                ThumbnailUrl = thumbnailUrl,
//                CreatedAt = DateTime.UtcNow,
//                UpdatedAt = DateTime.UtcNow
//            };

//            // 4. Save
//            _unitOfWork.Courses.Add(course);
//            await _unitOfWork.CompleteAsync();

//            return Ok(new { message = "Course created successfully.", courseId = course.Id });
//        }

//        // =========================================================
//        // 2. ADD SECTION (Chapter)
//        // =========================================================
//        [HttpPost("add-section")]
//        public async Task<IActionResult> AddSection([FromBody] SectionCreateDto model)
//        {
//            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

//            // 1. Verify Course Ownership
//            var course = await _unitOfWork.Courses.GetByIdAsync(model.CourseId);

//            if (course == null) return NotFound("Course not found.");
//            if (course.TeacherId != userId) return Unauthorized("You do not own this course.");

//            // 2. Create Section
//            var section = new CourseSection
//            {
//                CourseId = model.CourseId,
//                Title = model.Title,
//                OrderIndex = model.OrderIndex
//            };

//            // 3. Add to Repository (Using Generic Repository pattern)
//            // If you have a specific _unitOfWork.Sections, use that instead.
//            _unitOfWork.Repository<CourseSection>().Add(section);
//            await _unitOfWork.CompleteAsync();

//            return Ok(new { message = "Section added successfully.", sectionId = section.Id });
//        }

//        // =========================================================
//        // 3. ADD VIDEO LESSON
//        // =========================================================
//        // Note: Make sure you added VideoCreateDto to your DTOs/Lessons folder
//        [HttpPost("add-video")]
//        public async Task<IActionResult> AddVideo([FromBody] VideoCreateDto model)
//        {
//            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

//            // 1. Get Section to find the Course
//            var section = await _unitOfWork.Repository<CourseSection>().GetByIdAsync(model.SectionId);
//            if (section == null) return NotFound("Section not found.");

//            // 2. Verify Ownership via Course
//            var course = await _unitOfWork.Courses.GetByIdAsync(section.CourseId);
//            if (course.TeacherId != userId) return Unauthorized("You do not own this course.");

//            // 3. Create Video
//            var video = new CourseVideo
//            {
//                SectionId = model.SectionId,
//                CourseId = course.Id,       // Denormalized for easier querying
//                Title = model.Title,
//                VideoUrl = model.VideoUrl,
//                DurationSeconds = model.DurationSeconds,
//                IsPreview = model.IsPreview,
//                OrderIndex = model.OrderIndex
//            };

//            _unitOfWork.Repository<CourseVideo>().Add(video);

//            // 4. Update Course Stats (Optional but recommended)
//            course.TotalVideos++;
//            // course.TotalHours += ... (logic if needed)

//            await _unitOfWork.CompleteAsync();

//            return Ok(new { message = "Video added successfully." });
//        }

//        // =========================================================
//        // 4. PUBLISH COURSE
//        // =========================================================
//        [HttpPut("publish/{courseId}")]
//        public async Task<IActionResult> PublishCourse(int courseId)
//        {
//            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
//            var course = await _unitOfWork.Courses.GetByIdAsync(courseId);

//            if (course == null) return NotFound();
//            if (course.TeacherId != userId) return Unauthorized();

//            // Check if course has content
//            if (course.TotalVideos == 0)
//                return BadRequest("Cannot publish an empty course.");

//            course.Status = CourseStatus.Pending; // Send to Admin
//            course.UpdatedAt = DateTime.UtcNow;

//            await _unitOfWork.CompleteAsync();

//            return Ok(new { message = "Course submitted for review." });
//        }
//    }
//}