using EduMentorBD.Domain.Entities;
using EduMentorBD.Persistence.Context; // Or Infrastructure.Data
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EduMentorBD.WebAPI.Controllers
{
    // Note: This is an MVC Controller (returning Views), not an API Controller
    [Authorize(Roles = "Admin,SuperAdmin")]
    public class AdminController : Controller
    {
        private readonly ApplicationDbContext _context;
        private readonly UserManager<ApplicationUser> _userManager;

        public AdminController(ApplicationDbContext context, UserManager<ApplicationUser> userManager)
        {
            _context = context;
            _userManager = userManager;
        }

        // 1. MAIN DASHBOARD VIEW
        public async Task<IActionResult> Dashboard()
        {
            // Gather Statistics for the Dashboard
            ViewBag.TotalStudents = await _context.Students.CountAsync();
            ViewBag.TotalTeachers = await _context.Teachers.CountAsync();
            ViewBag.TotalCourses = await _context.Courses.CountAsync();
            ViewBag.PendingTeachers = await _context.Teachers.CountAsync(t => !t.IsVerified);

            return View();
        }

        // 2. TEACHER APPROVAL LIST
        public async Task<IActionResult> TeacherList()
        {
            // FIX: Removed .Include(t => t.TeacherSubjects) since Subject is deleted
            var teachers = await _context.Teachers.ToListAsync();
            return View(teachers);
        }

        // 3. APPROVE ACTION
        [HttpPost]
        public async Task<IActionResult> ApproveTeacher(string id)
        {
            var teacher = await _context.Teachers.FindAsync(id);
            if (teacher != null)
            {
                teacher.IsVerified = true;
                await _context.SaveChangesAsync();
            }
            return RedirectToAction("TeacherList");
        }

        // --- 4. DEPARTMENT MANAGEMENT ---
        public async Task<IActionResult> Departments()
        {
            // FIX: Removed .Include(d => d.Subjects) since Subject is deleted
            var departments = await _context.Departments.ToListAsync();
            return View(departments);
        }

        [HttpPost] // FIX: Removed the duplicate attribute
        public async Task<IActionResult> CreateDepartment(string name, string code, string description)
        {
            try
            {
                // 1. Validate that Name and Code are provided
                if (string.IsNullOrWhiteSpace(name) || string.IsNullOrWhiteSpace(code))
                {
                    TempData["Error"] = "Error: Name and Code are required!";
                    return RedirectToAction("Departments");
                }

                // 2. Create the Department object
                var newDept = new Department
                {
                    Name = name,
                    Code = code.ToUpper(), // Ensure code is uppercase (e.g., "SCI")
                    Description = description,
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                };

                // 3. Save to Database
                _context.Departments.Add(newDept);
                await _context.SaveChangesAsync();

                TempData["Success"] = "Department Created Successfully!";
            }
            catch (Exception ex)
            {
                // This catches database errors
                TempData["Error"] = $"Database Error: {ex.Message}";
            }

            return RedirectToAction("Departments");
        }

        
    }
}