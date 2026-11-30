using EduMentorBD.Application.DTOs;
using EduMentorBD.Domain.Entities;
using EduMentorBD.Persistence.Context;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace EduMentorBD.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
    public class OrderController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly UserManager<ApplicationUser> _userManager;

        public OrderController(ApplicationDbContext context, UserManager<ApplicationUser> userManager)
        {
            _context = context;
            _userManager = userManager;
        }

        // 1. STUDENT: Submit a new Buy Request
        [HttpPost("purchase")]
        [Authorize(Roles = "Student")]
        public async Task<IActionResult> PurchaseCourse([FromBody] CreateOrderDto model)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            // Get logged-in user ID
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();

            // 1. Check if Course Exists
            var course = await _context.Courses.FindAsync(model.CourseId);
            if (course == null) return NotFound("Course not found");

            // 2. Check if already enrolled
            var alreadyEnrolled = await _context.Enrollments
                .AnyAsync(e => e.StudentId == userId && e.CourseId == model.CourseId);
            if (alreadyEnrolled) return BadRequest("You are already enrolled in this course.");

            // 3. Check if a Pending Order already exists (prevent double submission)
            var pendingOrder = await _context.Orders
                .AnyAsync(o => o.UserId == userId && o.Status == "Pending" &&
                               o.OrderItems.Any(oi => oi.CourseId == model.CourseId));

            if (pendingOrder) return BadRequest("You already have a pending request for this course.");

            // 4. Create the Order
            var order = new Order
            {
                UserId = userId,
                PaymentMethod = model.PaymentMethod,
                TransactionId = model.TransactionId,
                SenderNumber = model.SenderNumber,
                TotalAmount = course.DiscountPrice ?? course.Price, // Use Discount price if available
                Status = "Pending",
                OrderDate = DateTime.UtcNow
            };

            // 5. Add Order Item
            var orderItem = new OrderItem
            {
                CourseId = course.Id,
                Price = course.DiscountPrice ?? course.Price
            };
            order.OrderItems.Add(orderItem);

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Order submitted successfully! Please wait for admin approval.", orderId = order.Id });
        }

        // 2. ADMIN: Approve Order & Enroll Student
        [HttpPost("approve")]
        [Authorize(AuthenticationSchemes =JwtBearerDefaults.AuthenticationScheme,Roles ="Admin")]
        public async Task<IActionResult> ApproveOrder([FromBody] ApproveOrderDto model)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems) // We need to know which course
                .FirstOrDefaultAsync(o => o.Id == model.OrderId);

            if (order == null) return NotFound("Order not found");
            if (order.Status != "Pending") return BadRequest($"Order is already {order.Status}");

            if (model.IsApproved)
            {
                // A. Update Order Status
                order.Status = "Approved";

                // B. Create Enrollment(s) for the student
                foreach (var item in order.OrderItems)
                {
                    // Double check enrollment doesn't exist just in case
                    var exists = await _context.Enrollments
                        .AnyAsync(e => e.StudentId == order.UserId && e.CourseId == item.CourseId);

                    if (!exists)
                    {
                        var enrollment = new Enrollment
                        {
                            StudentId = order.UserId,
                            CourseId = item.CourseId,
                            EnrolledAt = DateTime.UtcNow,
                            IsCompleted = false,
                            CompletionPercentage = 0
                        };
                        _context.Enrollments.Add(enrollment);
                    }
                }

                await _context.SaveChangesAsync();
                return Ok(new { message = "Order approved and Student Enrolled successfully." });
            }
            else
            {
                // Reject Order
                order.Status = "Rejected";
                order.StatusReason = model.StatusReason;
                await _context.SaveChangesAsync();
                return Ok(new { message = "Order has been rejected." });
            }
        }

        // GET: api/Order/pending
        // 🟢 CHANGED Route: "pending" -> "all"
        [HttpGet("all")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "Admin")]
        public async Task<IActionResult> GetAllOrders()
        {
            var allOrders = await _context.Orders
                // ❌ REMOVED: .Where(o => o.Status == "Pending") 
                // We want EVERYTHING now, not just pending ones.

                .Include(o => o.Student) // Joins with ApplicationUser table
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Course)
                .OrderByDescending(o => o.OrderDate) // Shows newest orders at the top
                .Select(o => new
                {
                    Id = o.Id,
                    UserId = o.UserId,
                    // Student Details
                    StudentName = o.Student.FullName,
                    StudentEmail = o.Student.Email,
                    StudentPhone = o.Student.PhoneNumber ?? "N/A",
                    ProfilePictureUrl = o.Student.ProfilePictureUrl,

                    // Course & Payment Details
                    CourseTitle = o.OrderItems.Select(oi => oi.Course.Title).FirstOrDefault(),
                    PaymentMethod = o.PaymentMethod,
                    TransactionId = o.TransactionId,
                    SenderNumber = o.SenderNumber,
                    TotalAmount = o.TotalAmount,
                    Status = o.Status, // ✅ Vital: We need this to show "Approved" vs "Pending"
                    StatusReason = o.StatusReason,
                    OrderDate = o.OrderDate
                })
                .ToListAsync();

            return Ok(allOrders);
        }

        // 3. STUDENT: View My Order History
        [HttpGet("my-orders")]
        [Authorize(Roles = "Student")]
        public async Task<IActionResult> GetMyOrders()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null) return Unauthorized();

            var myOrders = await _context.Orders
                .Where(o => o.UserId == userId)
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Course)
                .OrderByDescending(o => o.OrderDate)
                .Select(o => new
                {
                    Id = o.Id,
                    CourseTitle = o.OrderItems.Select(oi => oi.Course.Title).FirstOrDefault(),
                    CourseThumbnail = o.OrderItems.Select(oi => oi.Course.ThumbnailUrl).FirstOrDefault(),
                    PaymentMethod = o.PaymentMethod,
                    TransactionId = o.TransactionId,
                    TotalAmount = o.TotalAmount,
                    Status = o.Status,
                    StatusReason = o.StatusReason,
                    OrderDate = o.OrderDate
                })
                .ToListAsync();

            return Ok(myOrders);
        }
    }
}