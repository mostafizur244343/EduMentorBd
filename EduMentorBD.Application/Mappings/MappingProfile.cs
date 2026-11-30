using AutoMapper;
using EduMentorBD.Application.DTOs.Auth;
using EduMentorBD.Application.DTOs.Courses;
using EduMentorBD.Application.DTOs.Exams;
using EduMentorBD.Application.DTOs.Lessons;
using EduMentorBD.Application.DTOs.LiveClass;
using EduMentorBD.Application.DTOs.Payments;
using EduMentorBD.Application.DTOs.Student;
using EduMentorBD.Domain.Entities;
using Newtonsoft.Json;

namespace EduMentorBD.Application.Mappings
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            // --- AUTH MAPPINGS ---
            CreateMap<RegisterStudentDto, Student>()
                .ForMember(dest => dest.UserName, opt => opt.MapFrom(src => src.Email));

            CreateMap<RegisterAdminDto, AdminUser>()
                .ForMember(dest => dest.UserName, opt => opt.MapFrom(src => src.Email))
                .ForMember(dest => dest.AdminType, opt => opt.MapFrom(src => src.Designation));

            CreateMap<RegisterTeacherDto, Teacher>()
                .ForMember(dest => dest.UserName, opt => opt.MapFrom(src => src.Email));

            // --- COURSE & LESSON MAPPINGS ---
            CreateMap<LessonCreateDto, Lesson>();
            CreateMap<Lesson, LessonResponseDto>();

            // 1. Course Creation Mapping
            CreateMap<CourseCreateDto, Course>()
                .ForMember(dest => dest.ThumbnailUrl, opt => opt.Ignore())
                .ForMember(dest => dest.Department, opt => opt.Ignore());

            // 2. Course Response Mapping (✅ THIS FIXES "LESSON 0")
            CreateMap<Course, CourseResponseDto>()
                .ForMember(dest => dest.DepartmentName, opt => opt.MapFrom(src => src.Department != null ? src.Department.Name : "General"))
                .ForMember(dest => dest.CategoryId, opt => opt.MapFrom(src => src.CategoryId))
                .ForMember(dest => dest.Category, opt => opt.MapFrom(src => src.Category != null ? src.Category.Name : "General"))
                .ForMember(dest => dest.Teachers, opt => opt.MapFrom(src => src.CourseTeachers))
                .ForMember(dest => dest.TeacherId, opt => opt.MapFrom(src => 
                    src.CourseTeachers.Where(ct => ct.IsPrimary).Select(ct => ct.TeacherId).FirstOrDefault() ?? 
                    src.CourseTeachers.Select(ct => ct.TeacherId).FirstOrDefault()))
                .ForMember(dest => dest.TeacherName, opt => opt.MapFrom(src => 
                    src.CourseTeachers.Where(ct => ct.IsPrimary).Select(ct => ct.Teacher != null ? ct.Teacher.FullName : "Senior Mentor").FirstOrDefault() ?? 
                    src.CourseTeachers.Select(ct => ct.Teacher != null ? ct.Teacher.FullName : "Senior Mentor").FirstOrDefault()))
                // ✅ FIX: Calculate total lessons dynamically from the sections list
                // Make sure your CourseResponseDto has a property named 'TotalLessons' or 'TotalVideos'
                .ForMember(dest => dest.TotalLessons, opt => opt.MapFrom(src =>
                    src.Sections != null ? src.Sections.SelectMany(s => s.Lessons).Count() : 0))
                // ✅ OPTIONAL: If you want to see the full hierarchy in the response
                .ForMember(dest => dest.Status, opt => opt.MapFrom(src => src.Status.ToString()))
                .ForMember(dest => dest.Sections, opt => opt.MapFrom(src => src.Sections));


            CreateMap<CourseSection, SectionDto>()
                 .ForMember(dest => dest.Lessons, opt => opt.MapFrom(src => src.Lessons));

            // CourseTeacher Mapping
            CreateMap<CourseTeacher, CourseTeacherDto>()
                .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.TeacherId))
                .ForMember(dest => dest.FullName, opt => opt.MapFrom(src => src.Teacher != null ? src.Teacher.FullName : "Unknown"))
                .ForMember(dest => dest.ProfilePictureUrl, opt => opt.MapFrom(src => src.Teacher != null ? src.Teacher.ProfilePictureUrl : null))
                .ForMember(dest => dest.IsPrimary, opt => opt.MapFrom(src => src.IsPrimary));

            // --- STUDENT & ENROLLMENT ---
            CreateMap<Enrollment, StudentCourseResponseDto>()
                .ForMember(dest => dest.CourseId, opt => opt.MapFrom(src => src.CourseId))
                .ForMember(dest => dest.CourseTitle, opt => opt.MapFrom(src => src.Course.Title))
                .ForMember(dest => dest.ThumbnailUrl, opt => opt.MapFrom(src => src.Course.ThumbnailUrl))
                .ForMember(dest => dest.AverageRating, opt => opt.MapFrom(src => src.Course.AverageRating))
                .ForMember(dest => dest.ReviewCount, opt => opt.MapFrom(src => src.Course.ReviewCount));

            // --- EXAM & QUESTION MAPPINGS ---
            CreateMap<ExamCreateDto, Exam>()
                .ForMember(dest => dest.Questions, opt => opt.MapFrom(src => src.Questions));

            CreateMap<Exam, ExamResponseDto>()
                .ForMember(dest => dest.Questions, opt => opt.MapFrom(src => src.Questions));

            // Question Mappings (JSON String <-> List Conversion)
            CreateMap<Question, QuestionDto>()
                .ForMember(dest => dest.Options, option => option.MapFrom(src =>
                    string.IsNullOrEmpty(src.Options)
                    ? new List<string>()
                    : JsonConvert.DeserializeObject<List<string>>(src.Options)
                ));

            CreateMap<QuestionDto, Question>()
                .ForMember(dest => dest.Options, opt => opt.MapFrom(src => JsonConvert.SerializeObject(src.Options)));

            CreateMap<Question, QuestionResponseDto>()
                .ForMember(dest => dest.Options, opt => opt.MapFrom(src => string.IsNullOrEmpty(src.Options)
                ? new List<string>()
                : JsonConvert.DeserializeObject<List<string>>(src.Options)
                ));

            CreateMap<ExamAttempt, ExamSubmissionDto>().ReverseMap();

            CreateMap<ExamAttempt, ExamHistoryDto>()
                .ForMember(dest => dest.AttemptId, opt => opt.MapFrom(src => src.Id))
                .ForMember(dest => dest.ExamId, opt => opt.MapFrom(src => src.ExamId))
                .ForMember(dest => dest.ExamTitle, opt => opt.MapFrom(src => src.Exam != null ? src.Exam.Title : string.Empty))
                .ForMember(dest => dest.TotalMarks, opt => opt.MapFrom(src => src.Exam != null ? src.Exam.TotalMarks : 0))
                .ForMember(dest => dest.SubmittedAt, opt => opt.MapFrom(src => src.EndTime))
                .ForMember(dest => dest.ObtainedMarks, opt => opt.MapFrom(src => src.TotalObtainedMarks));

            // --- MISCELLANEOUS ---
            CreateMap<LiveClass, LiveClassDto>().ReverseMap();
            CreateMap<ChatMessage, ChatMessageDto>();

            CreateMap<Payment, PaymentDto>().ReverseMap();
            CreateMap<Student, StudentDto>().ReverseMap();
            CreateMap<DepartmentDto, Department>().ReverseMap();
        }
    }
}