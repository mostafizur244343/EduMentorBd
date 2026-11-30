using EduMentorBD.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace EduMentorBD.Controllers.MVCControllers
{
    // 1. MUST inherit from 'Controller', NOT 'ControllerBase'
    [ApiExplorerSettings(IgnoreApi = true)] // Hides it from Swagger
    public class HomeController : Controller
    {
        private readonly IUnitOfWork _unitOfWork;

        public HomeController(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IActionResult> Index()
        {
            // 2. Fetch data
            var popularCourses = await _unitOfWork.Courses.GetPopularCoursesAsync(3);

            // 3. Return the View (This works because we inherit from Controller)
            return View(popularCourses);
        }

        public IActionResult Privacy()
        {
            return View();
        }
    }
}