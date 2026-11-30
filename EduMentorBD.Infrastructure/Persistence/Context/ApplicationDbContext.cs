using EduMentorBD.Domain.Entities;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
 // To find ApplicationUser, Course, etc.
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;

namespace EduMentorBD.Persistence.Context
{
    public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        // Academic Structure
        public DbSet<Department> Departments { get; set; }

        // User Inheritance Tables
        public DbSet<Student> Students { get; set; }
        public DbSet<Teacher> Teachers { get; set; }
        public DbSet<AdminUser> AdminUsers { get; set; }

        // Course Management
        public DbSet<Course> Courses { get; set; }
        public DbSet<CourseTeacher> CourseTeachers { get; set; }
        public DbSet<CourseVideo> CourseVideos { get; set; }
        public DbSet<CourseSection> CourseSections { get; set; }
        public DbSet<Lesson> Lessons { get; set; }
        public DbSet<LectureSheet> LectureSheets { get; set; }
        public DbSet<DownloadLog> DownloadLogs { get; set; }


        // Exam System
        public DbSet<Exam> Exams { get; set; }
        public DbSet<Question> Questions { get; set; }
        public DbSet<ExamAttempt> ExamAttempts { get; set; }
        public DbSet<ExamAttemptDetail> ExamAttemptDetails { get; set; }

        // Live & Chat
        public DbSet<LiveClass> LiveClasses { get; set; }
        public DbSet<LiveClassAttendance> LiveClassAttendances { get; set; }
        public DbSet<ChatSession> ChatSessions { get; set; }
        public DbSet<ChatMessage> ChatMessages { get; set; }
        

        // Payment
        public DbSet<Payment> Payments { get; set; }
        public DbSet<Enrollment> Enrollments { get; set; }
        public DbSet<Notification> Notifications { get; set; }
        public DbSet<UserActivityLog> UserActivityLogs { get; set; }
        public DbSet<LessonProgress> LessonProgresses { get; set; }

        // 1. Add these DbSets
        public DbSet<Category> Categories { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }
        public DbSet<ContactMessage> ContactMessages { get; set; }
        public DbSet<Certificate> Certificates { get; set; }
        public DbSet<CourseReview> CourseReviews { get; set; }
        public DbSet<ForumQuestion> ForumQuestions { get; set; }
        public DbSet<ForumAnswer> ForumAnswers { get; set; }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            // Configure table names for Identity
            builder.Entity<ApplicationUser>().ToTable("Users");
            builder.Entity<IdentityRole>().ToTable("Roles");
            builder.Entity<IdentityUserRole<string>>().ToTable("UserRoles");
            builder.Entity<IdentityUserClaim<string>>().ToTable("UserClaims");
            builder.Entity<IdentityUserLogin<string>>().ToTable("UserLogins");
            builder.Entity<IdentityRoleClaim<string>>().ToTable("RoleClaims");
            builder.Entity<IdentityUserToken<string>>().ToTable("UserTokens");

            // Configure inheritance for User types (TPT - Table Per Type)
            builder.Entity<Student>().ToTable("Students");
            builder.Entity<Teacher>().ToTable("Teachers");
            builder.Entity<AdminUser>().ToTable("Admins");

            // Academic Structure Relationships
            // (Removed Group relationships)

            // Course-Teacher Many-to-Many Relationship
            builder.Entity<CourseTeacher>()
                .HasOne(ct => ct.Course)
                .WithMany(c => c.CourseTeachers)
                .HasForeignKey(ct => ct.CourseId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<CourseTeacher>()
                .HasOne(ct => ct.Teacher)
                .WithMany(t => t.CourseTeachers)
                .HasForeignKey(ct => ct.TeacherId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<Course>()
                .HasOne(c => c.Department)
                .WithMany()
                .HasForeignKey(c => c.DepartmentId)
                .OnDelete(DeleteBehavior.Restrict);


            // Configure Section Hierarchy
            builder.Entity<CourseSection>()
                .HasOne(cs => cs.Course)
                .WithMany(c => c.Sections)
                .HasForeignKey(cs => cs.CourseId)
                .OnDelete(DeleteBehavior.Cascade); // Deleting course deletes sections

            builder.Entity<Lesson>()
                .HasOne(l => l.Section)
                .WithMany(s => s.Lessons)
                .HasForeignKey(l => l.SectionId)
                .OnDelete(DeleteBehavior.Cascade); // Deleting section deletes lessons



            // Course Content Relationships
            builder.Entity<CourseVideo>()
                .HasOne(cv => cv.Course)
                .WithMany(c => c.Videos)
                .HasForeignKey(cv => cv.CourseId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<LectureSheet>()
                .HasOne(ls => ls.Course)
                .WithMany(c => c.LectureSheets)
                .HasForeignKey(ls => ls.CourseId)
                .OnDelete(DeleteBehavior.Cascade);

            // Enrollment Relationships
            builder.Entity<Enrollment>()
                .HasOne(ce => ce.Course)
                .WithMany(c => c.Enrollments)
                .HasForeignKey(ce => ce.CourseId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<Enrollment>()
                .HasOne(ce => ce.Student)
                .WithMany(s => s.Enrollments)
                .HasForeignKey(ce => ce.StudentId)
                .OnDelete(DeleteBehavior.Restrict);

            // Exam Relationships
            builder.Entity<Exam>()
                .HasOne(e => e.Course)
                .WithMany(c => c.Exams)
                .HasForeignKey(e => e.CourseId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<Question>()
                .HasOne(q => q.Exam)
                .WithMany(e => e.Questions)
                .HasForeignKey(q => q.ExamId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<ExamAttempt>()
                .HasOne(ea => ea.Exam)
                .WithMany(e => e.ExamAttempts)
                .HasForeignKey(ea => ea.ExamId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<ExamAttempt>()
                .HasOne(ea => ea.Student)
                .WithMany(s => s.ExamAttempts)
                .HasForeignKey(ea => ea.StudentId)
                .OnDelete(DeleteBehavior.Restrict);

            // Live Class Relationships
            builder.Entity<LiveClass>()
                .HasOne(lc => lc.Course)
                .WithMany()
                .HasForeignKey(lc => lc.CourseId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<LiveClass>()
                .HasOne(lc => lc.Teacher)
                .WithMany(t => t.LiveClasses)
                .HasForeignKey(lc => lc.TeacherId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<LiveClassAttendance>()
                .HasOne(lca => lca.LiveClass)
                .WithMany(lc => lc.Attendances)
                .HasForeignKey(lca => lca.LiveClassId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<LiveClassAttendance>()
                .HasOne(lca => lca.Student)
                .WithMany(s => s.LiveAttendances)
                .HasForeignKey(lca => lca.StudentId)
                .OnDelete(DeleteBehavior.Restrict);

            // Chat Relationships
            builder.Entity<ChatSession>()
                .HasOne(cs => cs.Student)
                .WithMany(s => s.ChatSessions)
                .HasForeignKey(cs => cs.StudentId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<ChatSession>()
                .HasOne(cs => cs.Teacher)
                .WithMany(t => t.ChatSessions)
                .HasForeignKey(cs => cs.TeacherId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<ChatMessage>()
                .HasOne(cm => cm.ChatSession)
                .WithMany(cs => cs.Messages)
                .HasForeignKey(cm => cm.ChatSessionId)
                .OnDelete(DeleteBehavior.Cascade);

            // Payment Relationships
            builder.Entity<Payment>()
                .HasOne(p => p.Student)
                .WithMany(s => s.Payments)
                .HasForeignKey(p => p.StudentId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<Payment>()
                .HasOne(p => p.Course)
                .WithMany()
                .HasForeignKey(p => p.CourseId)
                .OnDelete(DeleteBehavior.Restrict);

            // Add indexes for performance
            builder.Entity<Student>()
                .HasIndex(s => s.StudentId)
                .IsUnique();

            builder.Entity<Teacher>()
                .HasIndex(t => t.TeacherId)
                .IsUnique();

            builder.Entity<Course>()
                .HasIndex(c => c.Code)
                .IsUnique();

            builder.Entity<Exam>()
                .HasIndex(e => new { e.CourseId, e.Title })
                .IsUnique();
            builder.Entity<AdminUser>().HasIndex(a => a.AdminId).IsUnique();

            builder.Entity<LessonProgress>()
                .HasIndex(lp => new { lp.StudentId, lp.LessonId })
                .IsUnique();

            // Category Configuration
            builder.Entity<Category>()
                .HasMany(c => c.Courses)
                .WithOne(c => c.Category)
                .HasForeignKey(c => c.CategoryId)
                .OnDelete(DeleteBehavior.SetNull); // If category deleted, course remains but CategoryId becomes null

            // Order Master-Detail Configuration
            builder.Entity<Order>()
                .HasMany(o => o.OrderItems)
                .WithOne(oi => oi.Order)
                .HasForeignKey(oi => oi.OrderId)
                .OnDelete(DeleteBehavior.Cascade); // If Order deleted, delete items

            // Activity Log - Ensure User is linked correctly (if not already done)
            builder.Entity<UserActivityLog>()
                .HasOne(u => u.User)
                .WithMany()
                .HasForeignKey(u => u.UserId);

            // Certificate Configuration
            builder.Entity<Certificate>()
                .HasIndex(c => c.CertificateNumber)
                .IsUnique();

            builder.Entity<Certificate>()
                .HasOne(c => c.Student)
                .WithMany()
                .HasForeignKey(c => c.StudentId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<Certificate>()
                .HasOne(c => c.Course)
                .WithMany()
                .HasForeignKey(c => c.CourseId)
                .OnDelete(DeleteBehavior.Restrict);

            // CourseReview Configuration
            builder.Entity<CourseReview>()
                .HasOne(r => r.Course)
                .WithMany()
                .HasForeignKey(r => r.CourseId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<CourseReview>()
                .HasOne(r => r.Student)
                .WithMany()
                .HasForeignKey(r => r.StudentId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<CourseReview>()
                .HasIndex(r => new { r.CourseId, r.StudentId })
                .IsUnique(); // One review per student per course

            // Forum Configuration
            builder.Entity<ForumQuestion>()
                .HasMany(q => q.Answers)
                .WithOne(a => a.Question)
                .HasForeignKey(a => a.QuestionId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<ForumQuestion>()
                .HasOne(q => q.Student)
                .WithMany()
                .HasForeignKey(q => q.StudentId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<ForumAnswer>()
                .HasOne(a => a.User)
                .WithMany()
                .HasForeignKey(a => a.UserId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }

    
}