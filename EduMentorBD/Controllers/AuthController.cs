using AutoMapper;
using EduMentorBD.Application.DTOs.Auth;
using EduMentorBD.Domain.Entities;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace EduMentorBD.WebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    
    public class AuthController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly RoleManager<IdentityRole> _roleManager;
        private readonly SignInManager<ApplicationUser> _signInManager;
        private readonly IMapper _mapper;
        private readonly IConfiguration _configuration;
        private readonly IMemoryCache _memoryCache;

        public AuthController(
            UserManager<ApplicationUser> userManager,
            RoleManager<IdentityRole> roleManager,
            SignInManager<ApplicationUser> signInManager,
            IMapper mapper,
            IConfiguration configuration,
            IMemoryCache memoryCache)
        {
            _userManager = userManager;
            _roleManager = roleManager;
            _signInManager = signInManager;
            _mapper = mapper;
            _configuration = configuration;
            _memoryCache = memoryCache;
        }

        


        // ================= REGISTER STUDENT (Specific Endpoint) =================
        [HttpPost("register-student")]
        public async Task<IActionResult> RegisterStudent([FromBody] RegisterStudentDto model)
        {
            if (await _userManager.FindByEmailAsync(model.Email) != null)
                return BadRequest("Email already exists.");

            Student user = new Student()
            {
                Email = model.Email,
                SecurityStamp = Guid.NewGuid().ToString(),
                UserName = model.Email, // Note: This specific endpoint assumes Email is the username
                FullName = model.FullName,
                PhoneNumber = model.Phone,
                DateOfBirth = model.DateOfBirth,
                SchoolName = model.SchoolName,
                GuardianPhone = model.ParentPhone,
                ClassLevel = model.ClassLevel,
                Group = model.Group,
                Board = model.Board,
                ExamYear = model.ExamYear,
                IsActive = true // Students are active immediately
            };

            var result = await _userManager.CreateAsync(user, model.Password);

            if (!result.Succeeded)
                return BadRequest(result.Errors);

            await EnsureRoleExists("Student");
            await _userManager.AddToRoleAsync(user, "Student");

            return Ok(new { Message = "Student registered successfully" });
        }

        // ================= REGISTER TEACHER (Specific Endpoint) =================
        [HttpPost("register-teacher")]
        public async Task<IActionResult> RegisterTeacher([FromBody] RegisterTeacherDto model)
        {
            if (await _userManager.FindByEmailAsync(model.Email) != null)
                return BadRequest("Email already exists.");

            // 1. Map DTO to Teacher Entity
            var teacher = _mapper.Map<Teacher>(model);

            // 2. Set Manual Properties
            teacher.UserName = model.Email;
            teacher.CreatedAt = DateTime.UtcNow;

            // 🚨 CRITICAL FIX: Set to FALSE so they cannot login until approved
            teacher.IsActive = false;

            // teacher.IsVerified = false; // Remove this line if you removed the property from the Entity

            // 3. Create using UserManager
            var result = await _userManager.CreateAsync(teacher, model.Password);

            if (!result.Succeeded) return BadRequest(result.Errors);

            await EnsureRoleExists("Teacher");
            await _userManager.AddToRoleAsync(teacher, "Teacher");

            return Ok(new { Message = "Teacher registration successful. Please wait for admin approval." });
        }

        // ================= REGISTER ADMIN =================
        [HttpPost("register-admin")]
        public async Task<IActionResult> RegisterAdmin([FromBody] RegisterAdminDto model)
        {
            if (await _userManager.FindByEmailAsync(model.Email) != null)
                return BadRequest("Email already exists.");

            var admin = _mapper.Map<AdminUser>(model);
            admin.UserName = model.Email;
            admin.CreatedAt = DateTime.UtcNow;
            admin.IsActive = true; // Admins are active immediately

            var result = await _userManager.CreateAsync(admin, model.Password);

            if (!result.Succeeded) return BadRequest(result.Errors);

            await EnsureRoleExists("Admin");
            await _userManager.AddToRoleAsync(admin, "Admin");

            return Ok(new { Message = "Admin registered successfully" });
        }

        // ================= LOGIN (Supports Email OR Phone) =================
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto model)
        {
            ApplicationUser? user = null;

            // --- 1. INTELLIGENT USER LOOKUP ---
            // Check if input looks like a Phone Number
            if (System.Text.RegularExpressions.Regex.IsMatch(model.Email, @"^01[3-9]\d{8}$"))
            {
                // A. Try finding by fake email (for users who haven't updated email yet)
                var internalEmail = $"{model.Email}@edu.local";
                user = await _userManager.FindByEmailAsync(internalEmail);

                // B. If not found, try finding by actual Phone Number column (for users who UPDATED their email)
                if (user == null)
                {
                    // We search the Users table where PhoneNumber matches the input
                    user = _userManager.Users.FirstOrDefault(u => u.PhoneNumber == model.Email);
                }
            }
            else
            {
                // It's a normal email, find by email
                user = await _userManager.FindByEmailAsync(model.Email);
            }

            // If still null or password wrong
            if (user == null || !await _userManager.CheckPasswordAsync(user, model.Password))
                return Unauthorized(new { Message = "Invalid email/phone or password" });

            // --- 2. CHECK STATUS (IsActive) ---
            if (!user.IsActive)
            {
                if (await _userManager.IsInRoleAsync(user, "Teacher"))
                    return Unauthorized(new { Message = "Your account is pending Admin approval." });
                else
                    return Unauthorized(new { Message = "Your account has been deactivated." });
            }

            // --- 3. GENERATE TOKEN ---
            var roles = await _userManager.GetRolesAsync(user);
            var tokenString = GenerateJwtToken(user, roles);

            return Ok(new AuthResponseDto
            {
                IsSuccess = true,
                Token = tokenString,
                Message = "Login successful",
                FullName = user.FullName,
                Expiration = DateTime.UtcNow.AddDays(1)
            });
        }


        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordDto model)
        {
            ApplicationUser? user = null;

            // Find user by Email OR Phone (Reuse logic)
            if (System.Text.RegularExpressions.Regex.IsMatch(model.Identifier, @"^01[3-9]\d{8}$"))
            {
                user = _userManager.Users.FirstOrDefault(u => u.PhoneNumber == model.Identifier);
                if (user == null) user = await _userManager.FindByEmailAsync($"{model.Identifier}@edu.local");
            }
            else
            {
                user = await _userManager.FindByEmailAsync(model.Identifier);
            }

            if (user == null) return BadRequest("User not found.");

            // Generate 6-digit OTP
            var otp = new Random().Next(100000, 999999).ToString();

            // Store OTP in Cache for 5 minutes (Key: "OTP_userId")
            _memoryCache.Set($"OTP_{user.Id}", otp, TimeSpan.FromMinutes(5));

            // Log OTP for development/testing
            System.Diagnostics.Debug.WriteLine($"[OTP LOG] For {user.Email}: {otp}");

            // In production, you would call an IEmailService or ISmsService here
            // _messageService.SendOtp(user.Email, otp);

            return Ok(new { Message = "OTP generated successfully. Please check your email or phone." });
        }


        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordDto model)
        {
            var user = await _userManager.FindByIdAsync(model.UserId);
            if (user == null) return BadRequest("User not found.");

            // Verify OTP
            if (!_memoryCache.TryGetValue($"OTP_{user.Id}", out string? storedOtp) || storedOtp != model.Otp)
            {
                return BadRequest("Invalid or expired OTP.");
            }

            // Reset Password
            var token = await _userManager.GeneratePasswordResetTokenAsync(user);
            var result = await _userManager.ResetPasswordAsync(user, token, model.NewPassword);

            if (!result.Succeeded) return BadRequest(result.Errors);

            // Clear OTP
            _memoryCache.Remove($"OTP_{user.Id}");

            return Ok(new { Message = "Password has been reset successfully. You can now login." });
        }

        // ================= OTP VERIFICATION (Unified) =================
        [HttpPost("send-otp")]
        public async Task<IActionResult> SendOtp([FromBody] string identifier)
        {
            ApplicationUser? user = null;
            if (System.Text.RegularExpressions.Regex.IsMatch(identifier, @"^01[3-9]\d{8}$"))
            {
                user = await _userManager.Users.FirstOrDefaultAsync(u => u.PhoneNumber == identifier);
                if (user == null) user = await _userManager.FindByEmailAsync($"{identifier}@edu.local");
            }
            else
            {
                user = await _userManager.FindByEmailAsync(identifier);
            }

            if (user == null) return BadRequest("User not found.");

            var otp = new Random().Next(100000, 999999).ToString();
            _memoryCache.Set($"OTP_{user.Id}", otp, TimeSpan.FromMinutes(5));

            // Log OTP for development/testing
            System.Diagnostics.Debug.WriteLine($"[OTP LOG] For {identifier}: {otp}");

            return Ok(new { Message = "OTP sent successfully.", UserId = user.Id, DebugOtp = otp });
        }

        [HttpPost("verify-otp")]
        public async Task<IActionResult> VerifyOtp([FromBody] OtpVerificationDto model)
        {
            var user = await _userManager.FindByIdAsync(model.UserId);
            if (user == null) return BadRequest("User not found.");

            if (!_memoryCache.TryGetValue($"OTP_{user.Id}", out string? storedOtp) || storedOtp != model.Otp)
            {
                return BadRequest("Invalid or expired OTP.");
            }

            // Mark Phone as Confirmed if it was a phone-based verification
            if (!string.IsNullOrEmpty(user.PhoneNumber))
            {
                user.PhoneNumberConfirmed = true;
                await _userManager.UpdateAsync(user);
            }

            _memoryCache.Remove($"OTP_{user.Id}");

            return Ok(new { Message = "OTP verified successfully.", IsSuccess = true });
        }

        // ================= SMART REGISTER (Unified Endpoint) =================
        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterSmartDto model)
        {
            string email = "";
            string phone = "";
            string userName = model.UserIdentifier;

            // --- 1. DETECT EMAIL vs PHONE ---
            if (model.UserIdentifier.Contains("@"))
            {
                email = model.UserIdentifier;
            }
            else if (System.Text.RegularExpressions.Regex.IsMatch(model.UserIdentifier, @"^01[3-9]\d{8}$"))
            {
                phone = model.UserIdentifier;
                email = $"{phone}@edu.local"; // Generate fake email for phone users
            }
            else
            {
                return BadRequest("Please enter a valid Email or an 11-digit Phone Number.");
            }

            // --- 2. CHECK IF USER EXISTS ---
            var existingUser = await _userManager.FindByEmailAsync(email);
            if (existingUser != null) return BadRequest("User already exists.");

            // --- 3. CREATE TEACHER ---
            if (model.Role == "Teacher")
            {
                var teacher = new Teacher
                {
                    FullName = model.FullName,
                    UserName = userName,
                    Email = email,
                    PhoneNumber = phone,
                    CreatedAt = DateTime.UtcNow,

                    // 🚨 CRITICAL FIX: Set to FALSE
                    IsActive = false

                    // IsVerified = false // Remove if unused
                };

                var result = await _userManager.CreateAsync(teacher, model.Password);
                if (!result.Succeeded) return BadRequest(result.Errors);

                await EnsureRoleExists("Teacher");
                await _userManager.AddToRoleAsync(teacher, "Teacher");

                return Ok(new { Message = "Registration successful! Please wait for Admin approval." });
            }
            // --- 4. CREATE STUDENT ---
            else
            {
                var student = new Student
                {
                    FullName = model.FullName,
                    UserName = userName,
                    Email = email,
                    PhoneNumber = phone,
                    CreatedAt = DateTime.UtcNow,
                    IsActive = true // Students are active immediately
                };

                var result = await _userManager.CreateAsync(student, model.Password);
                if (!result.Succeeded) return BadRequest(result.Errors);

                await EnsureRoleExists("Student");
                await _userManager.AddToRoleAsync(student, "Student");

                return Ok(new { Message = "Student registration successful!" });
            }
        }

        // ================= HELPER METHODS =================
        private async Task EnsureRoleExists(string roleName)
        {
            if (!await _roleManager.RoleExistsAsync(roleName))
            {
                await _roleManager.CreateAsync(new IdentityRole(roleName));
            }
        }

        private string GenerateJwtToken(ApplicationUser user, IList<string> roles)
        {
            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.Id),
                new Claim(JwtRegisteredClaimNames.Email, user.Email ?? ""),
                new Claim("FullName", user.FullName ?? "User"),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
            };

            foreach (var role in roles)
            {
                claims.Add(new Claim(ClaimTypes.Role, role));
            }

            var keyString = _configuration["JwtSettings:Key"];
            if (string.IsNullOrEmpty(keyString))
                throw new InvalidOperationException("JwtSettings:Key is not configured.");
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(keyString));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.Now.AddHours(6),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        [HttpPost("change-password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordDto model)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null)
            {
                // If endpoint is called openly, try finding by email
                var u = await _userManager.FindByEmailAsync(model.Email);
                // NOTE: Usually change password requires being logged in (Bearer Token). 
                // Since you asked for "Email and Old Password", I will support non-logged in flow too if needed,
                // But generally, this should be an Authorized endpoint.
                if (u != null) userId = u.Id;
            }

            if (userId == null) return Unauthorized("User not found.");

            var user = await _userManager.FindByIdAsync(userId);
            if (user == null) return NotFound("User not found.");

            var result = await _userManager.ChangePasswordAsync(user, model.OldPassword, model.NewPassword);

            if (!result.Succeeded)
            {
                return BadRequest(result.Errors);
            }

            return Ok(new { Message = "Password changed successfully." });
        }

    }
}