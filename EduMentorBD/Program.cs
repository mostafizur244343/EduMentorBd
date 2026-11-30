using EduMentorBD.Application.Interfaces;
using EduMentorBD.Application.Mappings;
using EduMentorBD.Domain.Entities;
using EduMentorBD.Infrastructure.Repositories;
using EduMentorBD.Infrastructure.Services;
using EduMentorBD.Persistence.Context;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using System.Text.Json.Serialization;
using Microsoft.Extensions.FileProviders;
using System.IO;
using System.IdentityModel.Tokens.Jwt;
using EduMentorBD.WebAPI.Hubs;

// JwtSecurityTokenHandler.DefaultInboundClaimTypeMap.Clear(); // Using default mapping

var builder = WebApplication.CreateBuilder(args);

// 1. DATABASE
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// 2. IDENTITY (User Management)
builder.Services.AddIdentity<ApplicationUser, IdentityRole>(options =>
{
    options.Password.RequireDigit = true;
    options.Password.RequireUppercase = true;
    options.Password.RequireNonAlphanumeric = false;
    options.Password.RequiredLength = 6;
})
    .AddEntityFrameworkStores<ApplicationDbContext>()
    .AddDefaultTokenProviders();

// 3. AUTH: Smart scheme that selects Cookie vs JWT based on Authorization header
builder.Services.AddAuthentication(options =>
{
    options.DefaultScheme = "Smart";
})
.AddPolicyScheme("Smart", "Cookie or Bearer", options =>
{
    options.ForwardDefaultSelector = context =>
    {
        var authHeader = context.Request.Headers["Authorization"].FirstOrDefault();
        return string.IsNullOrEmpty(authHeader) ? CookieAuthenticationDefaults.AuthenticationScheme : JwtBearerDefaults.AuthenticationScheme;
    };
})
.AddCookie(CookieAuthenticationDefaults.AuthenticationScheme, cookieOptions =>
{
    cookieOptions.LoginPath = "/Account/Login";
    cookieOptions.Cookie.Name = "EduMentor.Auth";
})
.AddJwtBearer(JwtBearerDefaults.AuthenticationScheme, options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = false,   // Keep these false for dev
        ValidateAudience = false, // Keep these false for dev
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["JwtSettings:Issuer"],
        ValidAudience = builder.Configuration["JwtSettings:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["JwtSettings:Key"]!)),

        // ✅ Standard mapping: 'sub' in JWT becomes ClaimTypes.NameIdentifier
        NameClaimType = "sub",
        RoleClaimType = "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"
    };

    options.Events = new JwtBearerEvents
    {
        OnAuthenticationFailed = context =>
        {
            Console.WriteLine("Auth Failed: " + context.Exception.Message);
            return Task.CompletedTask;
        },
        OnTokenValidated = context =>
        {
            Console.WriteLine("Token Validated Successfully!");
            return Task.CompletedTask;
        },
        OnMessageReceived = context =>
        {
            Console.WriteLine("Token Received"); // Cleaned up logging to avoid flooding console with token strings
            return Task.CompletedTask;
        }
    };
});

// 4. CORS (Allow Angular dev server + production frontend from env)
var allowedOrigins = builder.Configuration["AllowedOrigins"]?
    .Split(';', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
    ?? new[] { "http://localhost:4200", "http://localhost:3000", "http://localhost:5173" };
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// 5. SERVICES & MAPPING
builder.Services.AddAutoMapper(cfg => cfg.AddProfile<MappingProfile>());

// Add controllers + Razor Pages + JSON options
builder.Services.AddControllersWithViews()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
    });

builder.Services.AddRazorPages();

builder.Services.AddScoped<IUnitOfWork, UnitOfWork>();
builder.Services.AddScoped<IFileService, LocalFileService>();
builder.Services.AddSignalR();

var app = builder.Build();

// PIPELINE
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}

if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}
app.UseStaticFiles();

app.UseRouting();

app.UseCors("AllowFrontend");

// ✅ Authentication MUST be before Authorization
app.UseAuthentication();
app.UseAuthorization();

// Map controllers and Razor Pages
app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");
app.MapRazorPages();
app.MapControllers();
app.MapHub<ChatHub>("/chatHub");

// Apply pending EF Core migrations at startup (creates the schema on a
// fresh database, e.g. the Somee free SQL Server on first deploy).
using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    await dbContext.Database.MigrateAsync();
}

// Role seeding
using (var scope = app.Services.CreateScope())
{
    var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
    string[] roles = { "Admin", "Teacher", "Student" };
    foreach (var role in roles)
    {
        if (!await roleManager.RoleExistsAsync(role))
            await roleManager.CreateAsync(new IdentityRole(role));
    }
}

// --- TAXONOMY SEEDING & CLEANUP ---
using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    Console.WriteLine($"[TAXONOMY] DB Provider: {context.Database.ProviderName}");
    // Mask password but show core details
    string conn = context.Database.GetDbConnection().ConnectionString;
    Console.WriteLine($"[TAXONOMY] Connection: {conn.Split(';')[0]};{conn.Split(';')[1]}");

    // 1. Standard Categories (Levels)
    var standardCategories = new[] { "JSC", "SSC", "HSC", "Admission", "Skill Development", "Job Preparation" };
    foreach (var name in standardCategories)
    {
        if (!await context.Categories.AnyAsync(c => c.Name == name))
        {
            await context.Categories.AddAsync(new Category { Name = name, DisplayOrder = Array.IndexOf(standardCategories, name) });
        }
    }
    await context.SaveChangesAsync();

    var jsc = await context.Categories.FirstAsync(c => c.Name == "JSC");
    var ssc = await context.Categories.FirstAsync(c => c.Name == "SSC");
    var hsc = await context.Categories.FirstAsync(c => c.Name == "HSC");

    // 2. Standard Departments per Level
    var academicLevels = new[] { jsc, ssc, hsc };
    foreach (var level in academicLevels)
    {
        var depts = level.Name == "JSC" 
            ? new[] { ("General Education", "GEN") }
            : new[] { ("Science", "SCI"), ("Business Studies", "BUS"), ("Humanities", "HUM") };

        foreach (var (name, code) in depts)
        {
            if (!await context.Departments.AnyAsync(d => d.Name == name && d.CategoryId == level.Id))
            {
                await context.Departments.AddAsync(new Department 
                { 
                    Name = name, 
                    Code = code, 
                    CategoryId = level.Id,
                    IsActive = true 
                });
            }
        }
    }
    await context.SaveChangesAsync();

    // 3. Cleanup & Fixes
    var fixLog = new StringBuilder();
    fixLog.AppendLine($"--- Simplified Taxonomy Fix Session: {DateTime.Now} ---");

    // Re-link orphaned departments to standard categories based on name
    var orphans = await context.Departments.Where(d => d.CategoryId == null).ToListAsync();
    foreach (var dept in orphans)
    {
        if (dept.Name.Contains("SSC")) dept.CategoryId = ssc.Id;
        else if (dept.Name.Contains("HSC")) dept.CategoryId = hsc.Id;
        else dept.CategoryId = jsc.Id;
        fixLog.AppendLine($"[FIX] Linked Orphan Dept {dept.Name} to {dept.CategoryId}");
    }

    // Re-link orphaned courses
    var orphanedCourses = await context.Courses.Where(c => c.CategoryId == null).ToListAsync();
    foreach (var course in orphanedCourses)
    {
        if (course.Title.Contains("SSC")) course.CategoryId = ssc.Id;
        else if (course.Title.Contains("HSC")) course.CategoryId = hsc.Id;
        else course.CategoryId = jsc.Id;
        fixLog.AppendLine($"[FIX] Linked Orphan Course {course.Title} to {course.CategoryId}");
    }

    if (orphans.Any() || orphanedCourses.Any()) await context.SaveChangesAsync();

    if (fixLog.Length > 100)
    {
        try
        {
            await File.AppendAllTextAsync("e:\\taxonomy_cleanup.log", fixLog.ToString());
        }
        catch
        {
            // Non-Windows hosts (e.g. Render) have no E:\ drive; the log is best-effort.
            Console.WriteLine(fixLog.ToString());
        }
    }
}

// Serve Angular production files
var clientDistPath = Path.Combine(app.Environment.ContentRootPath, "ClientApp", "dist");
if (Directory.Exists(clientDistPath))
{
    app.UseStaticFiles(new StaticFileOptions
    {
        FileProvider = new PhysicalFileProvider(clientDistPath),
        RequestPath = ""
    });

    app.MapFallbackToFile("{*path:nonfile}", Path.Combine("ClientApp", "dist", "index.html"));
}

app.MapGet("/health", () => Results.Ok(new { status = "Healthy", timestamp = DateTime.UtcNow }));

app.Run();