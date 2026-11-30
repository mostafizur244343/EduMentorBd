using EduMentorBD.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;


namespace EduMentorBD.Application.Interfaces
{
    public interface IUnitOfWork : IDisposable
    {
        // Define your Repositories here
        ICourseRepository Courses { get; }
        IGenericRepository<Lesson> Lessons { get; } // Add this
        IGenericRepository<Department> Departments { get; } // Add this
        IGenericRepository<Enrollment> Enrollments { get; }
        IExamRepository Exams { get; }

        // 2. Add the missing repositories
        IGenericRepository<Question> Questions { get; }
       IExamAttemptRepository ExamAttempts { get; }
        IGenericRepository<LiveClass> LiveClasses { get; }
        IGenericRepository<ChatSession> ChatSessions { get; }
        IGenericRepository<ChatMessage> ChatMessages { get; }


        IGenericRepository<Student> Students { get; }
        ITeacherRepository Teachers { get; }
        IGenericRepository<AdminUser> Admins { get; }
        IGenericRepository<Payment> Payments { get; }
        IGenericRepository<LiveClassAttendance> LiveClassAttendances { get; }
        IGenericRepository<LectureSheet> LectureSheets { get; }
        IGenericRepository<TeacherSubject> TeacherSubjects { get; }
        IGenericRepository<LessonProgress> LessonProgresses { get; }
        INotificationRepository Notifications { get; }
        // ✅ ADD THIS METHOD to fix the error:
        IGenericRepository<T> Repository<T>() where T : class;

        Task<int> CompleteAsync(); // This replaces _context.SaveChangesAsync()
    }
}
