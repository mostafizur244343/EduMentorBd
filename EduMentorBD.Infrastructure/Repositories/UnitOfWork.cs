using EduMentorBD.Application.Interfaces;
using EduMentorBD.Domain.Entities;
using EduMentorBD.Persistence.Context;
using System.Collections;
using System.Runtime.Intrinsics.X86;

namespace EduMentorBD.Infrastructure.Repositories
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly ApplicationDbContext _context;
        private Hashtable _repositories = new Hashtable();

        public UnitOfWork(ApplicationDbContext context)
        {
            _context = context;

            // Existing initializations...
            Courses = new CourseRepository(_context);
            Departments = new GenericRepository<Department>(_context);
            Lessons = new GenericRepository<Lesson>(_context);
            Enrollments = new GenericRepository<Enrollment>(_context);

            // --- NEW UPDATES START HERE ---

            // 1. Initialize the custom Exam Repository
            Exams = new ExamRepository(_context);
            Questions = new GenericRepository<Question>(_context);

            // 2. Initialize the standard generic ones
            ExamAttempts = new ExamAttemptRepository(_context);
            LiveClasses = new GenericRepository<LiveClass>(_context);
            ChatSessions = new GenericRepository<ChatSession>(_context);
            ChatMessages = new GenericRepository<ChatMessage>(_context);

            // --- NEW UPDATES END HERE ---
            Students=new GenericRepository<Student>(_context);
            Teachers=new TeacherRepository(_context);
            TeacherSubjects =new GenericRepository<TeacherSubject>(_context);
            Admins=new GenericRepository<AdminUser>(_context);
            Payments=new GenericRepository<Payment>(_context);
            LiveClassAttendances=new GenericRepository<LiveClassAttendance>(_context);
            LectureSheets = new GenericRepository<LectureSheet>(_context);
            Notifications = new NotificationRepository(_context);
            NotificationsGeneric = new GenericRepository<Notification>(_context);
            LessonProgresses = new GenericRepository<LessonProgress>(_context);
            UserActivityLogs = new GenericRepository<UserActivityLog>(_context);


        }

        public ICourseRepository Courses { get; private set; }
        public IGenericRepository<Department> Departments { get; private set; }
        public IGenericRepository<Lesson> Lessons { get; private set; }
        public IGenericRepository<Enrollment> Enrollments { get; private set; }

        // Interface Implementations
        public IExamRepository Exams { get; private set; } // Must match IUnitOfWork type
        public IGenericRepository<Question> Questions { get; private set; }
        public IExamAttemptRepository ExamAttempts { get; private set; }
        public IGenericRepository<LiveClass> LiveClasses { get; private set; }
        public IGenericRepository<ChatSession> ChatSessions { get; private set; }
        public IGenericRepository<ChatMessage> ChatMessages { get; private set; }
        public IGenericRepository<Student> Students { get; private set; }
        public ITeacherRepository Teachers { get; private set; }
        public IGenericRepository<TeacherSubject> TeacherSubjects {  get; private set; }
        public IGenericRepository<AdminUser> Admins { get; private set; }
        public IGenericRepository<Payment> Payments { get; private set; }
        public IGenericRepository<LiveClassAttendance> LiveClassAttendances { get; private set; }
        public IGenericRepository<LectureSheet> LectureSheets { get; private set; }
        public INotificationRepository Notifications { get; private set; }
        
        public IGenericRepository<Notification> NotificationsGeneric { get; private set; }
        public IGenericRepository<LessonProgress> LessonProgresses { get; private set; }
        public IGenericRepository<UserActivityLog> UserActivityLogs { get; private set; }

        // ✅ IMPLEMENT THE GENERIC REPOSITORY METHOD
        public IGenericRepository<T> Repository<T>() where T : class
        {
            if (_repositories == null) _repositories = new Hashtable();

            var type = typeof(T).Name;

            if (!_repositories.ContainsKey(type))
            {
                var repositoryType = typeof(GenericRepository<>);
                var repositoryInstance = Activator.CreateInstance(repositoryType.MakeGenericType(typeof(T)), _context);
                _repositories.Add(type, repositoryInstance);
            }

            return (IGenericRepository<T>)_repositories[type]!;
        }

        public async Task<int> CompleteAsync()
        {
            return await _context.SaveChangesAsync();
        }

        public void Dispose()
        {
            _context.Dispose();
        }
    }
}