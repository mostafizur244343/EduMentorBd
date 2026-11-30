using EduMentorBD.Persistence.Context;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EduMentorBD.WebAPI.Controllers
{
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin,SuperAdmin")]
    [Route("api/[controller]")]
    [ApiController]
    public class RevenueController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public RevenueController(ApplicationDbContext context)
        {
            _context = context;
        }

        // 1. GET: api/Revenue/stats
        [HttpGet("stats")]
        public async Task<IActionResult> GetRevenueStats()
        {
            var today = DateTime.UtcNow.Date;
            var sevenDaysAgo = today.AddDays(-7);
            var thirtyDaysAgo = today.AddDays(-30);

            var orders = await _context.Orders
                .Where(o => o.Status == "Approved")
                .ToListAsync();

            var stats = new
            {
                TotalRevenue = orders.Sum(o => o.TotalAmount),
                TodayRevenue = orders.Where(o => o.OrderDate >= today).Sum(o => o.TotalAmount),
                WeeklyRevenue = orders.Where(o => o.OrderDate >= sevenDaysAgo).Sum(o => o.TotalAmount),
                MonthlyRevenue = orders.Where(o => o.OrderDate >= thirtyDaysAgo).Sum(o => o.TotalAmount),
                TotalOrders = orders.Count,
                PendingOrders = await _context.Orders.CountAsync(o => o.Status == "Pending")
            };

            return Ok(stats);
        }

        // 2. GET: api/Revenue/chart-data
        [HttpGet("chart-data")]
        public async Task<IActionResult> GetChartData()
        {
            var thirtyDaysAgo = DateTime.UtcNow.Date.AddDays(-30);

            var data = await _context.Orders
                .Where(o => o.Status == "Approved" && o.OrderDate >= thirtyDaysAgo)
                .GroupBy(o => o.OrderDate.Date)
                .Select(g => new
                {
                    Date = g.Key.ToString("yyyy-MM-dd"),
                    Amount = g.Sum(o => o.TotalAmount)
                })
                .OrderBy(g => g.Date)
                .ToListAsync();

            return Ok(data);
        }

        // 3. GET: api/Revenue/course-breakdown
        [HttpGet("course-breakdown")]
        public async Task<IActionResult> GetCourseBreakdown()
        {
            var breakdown = await _context.OrderItems
                .Where(oi => oi.Order.Status == "Approved")
                .GroupBy(oi => oi.Course.Title)
                .Select(g => new
                {
                    CourseTitle = g.Key,
                    Revenue = g.Sum(oi => oi.Price),
                    SalesCount = g.Count()
                })
                .OrderByDescending(g => g.Revenue)
                .ToListAsync();

            return Ok(breakdown);
        }
    }
}
