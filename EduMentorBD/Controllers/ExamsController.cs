using AutoMapper;
using EduMentorBD.Application.DTOs.Exams;
using EduMentorBD.Application.DTOs.General;
using EduMentorBD.Application.Interfaces;
using EduMentorBD.Domain.Entities;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace EduMentorBD.WebAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ExamsController : ControllerBase
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public ExamsController(IUnitOfWork unitOfWork, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        // CREATE EXAM (Teacher Only)
        [HttpPost]
        [Authorize(Roles = "Teacher,Admin", AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
        public async Task<IActionResult> CreateExam(ExamCreateDto examDto)
        {
            var exam = _mapper.Map<Exam>(examDto);

            // Assign questions to this exam explicitly to ensure FK integrity
            if (exam.Questions != null && examDto.Questions !=null)
            {
                var entityQuestions=exam.Questions.ToList();
                var dtoQuestions=examDto.Questions.ToList();
                for (int i = 0; i < entityQuestions.Count; i++)
                {
                    var qEntity = entityQuestions[i];
                    var qDto = dtoQuestions[i];

                    qEntity.Exam= exam;

                    // FORCE COPY the Correct Answer (Bypasses AutoMapper issues)
                    qEntity.CorrectAnswer=qDto.CorrectAnswer;
                }

            }

            //  Save to DB
            await _unitOfWork.Exams.AddAsync(exam);
            await _unitOfWork.CompleteAsync();

            return Ok(new { Message = "Exam created", ExamId = exam.Id });
        }

        // UPDATE EXAM (Teacher Only)
        [HttpPut("{id}")]
        [Authorize(Roles = "Teacher,Admin", AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
        public async Task<IActionResult> UpdateExam(int id, ExamCreateDto examDto)
        {
            var existingExam = await _unitOfWork.Exams.GetExamWithQuestionsAsync(id);
            if (existingExam == null) return NotFound("Exam not found");

            // Update exam properties
            existingExam.Title = examDto.Title;
            existingExam.Description = examDto.Description;
            existingExam.ExamType = examDto.ExamType;
            existingExam.Duration = examDto.Duration;
            existingExam.TotalMarks = examDto.TotalMarks;

            // Replace questions (delete old, add new)
            if (existingExam.Questions == null)
            {
                existingExam.Questions = new List<Question>();
            }
            else
            {
                existingExam.Questions.Clear();
            }

            var newQuestions = _mapper.Map<List<Question>>(examDto.Questions);
            if (newQuestions != null)
            {
                foreach (var q in newQuestions)
                {
                    q.Exam = existingExam;
                    q.CorrectAnswer = examDto.Questions[newQuestions.IndexOf(q)].CorrectAnswer;
                    existingExam.Questions.Add(q);
                }
            }

            await _unitOfWork.CompleteAsync();
            return Ok(new { Message = "Exam updated successfully" });
        }

        // GET EXAM FOR STUDENT (Take Exam)
        [HttpGet("{id}")]
        [Authorize(AuthenticationSchemes =JwtBearerDefaults.AuthenticationScheme)]
        public async Task<ActionResult<ExamResponseDto>> GetExamForStudent(int id)
        {
            var studentId= User.FindFirstValue(ClaimTypes.NameIdentifier);

            var existingAttempt = await _unitOfWork.ExamAttempts.FindAsync(a => a.ExamId == id && a.StudentId == studentId);

            if(existingAttempt.Any())
            {
                return BadRequest(new {Message="You have already attempted this exam." });
            }
            var exam = await _unitOfWork.Exams.GetExamWithQuestionsAsync(id);
            if (exam == null) return NotFound();

            return Ok(_mapper.Map<ExamResponseDto>(exam));
        }

        [HttpPost("submit")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
        public async Task<IActionResult> SubmitExam(ExamSubmissionDto dto)
        {
            var studentId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(studentId)) return Unauthorized();

            // 1. Check if already attempted
            var existingAttempt = await _unitOfWork.ExamAttempts
                .FindAsync(a => a.ExamId == dto.ExamId && a.StudentId == studentId);

            if (existingAttempt.Any())
            {
                return BadRequest(new { Message = "You have already attempted this exam." });
            }

            // 2. Get Exam
            var exam = await _unitOfWork.Exams.GetExamWithQuestionsAsync(dto.ExamId);
            if (exam == null) return NotFound("Exam not found");

            // 3. Calculate Score
            int totalScore = 0;
            var detailsList = new List<ExamAttemptDetail>();

            if (dto.Answers != null && exam.Questions != null)
            {
                foreach (var answerPair in dto.Answers)
                {
                    var questionId = answerPair.Key;
                    var studentAnswer = answerPair.Value;
                    bool isCorrect= false;

                    var dbQuestion = exam.Questions.FirstOrDefault(q => q.Id == questionId);

                    if (dbQuestion != null)
                    {
                        // Case-insensitive comparison
                        if (string.Equals(dbQuestion.CorrectAnswer?.Trim(), studentAnswer?.Trim(), StringComparison.OrdinalIgnoreCase))
                        {
                            totalScore += dbQuestion.Marks;
                            isCorrect = true;
                        }

                        detailsList.Add(new ExamAttemptDetail
                        {
                            QuestionId = questionId,
                            StudentAnswer = studentAnswer,
                            IsCorrect = isCorrect
                        } );
                    }
                }
            }

            // 4. Save Attempt
            var attempt = new ExamAttempt
            {
                ExamId = dto.ExamId,
                StudentId = studentId,
                StartTime = dto.StartTime,
                EndTime = DateTime.UtcNow,
                Status = "Completed",
                TotalObtainedMarks = totalScore,

                Details=detailsList
            };

            await _unitOfWork.ExamAttempts.AddAsync(attempt);
            await _unitOfWork.CompleteAsync();

            return Ok(new { Message = "Exam submitted successfully", Score = totalScore });
        }


        [HttpGet("{courseId}/submissions")]
        [Authorize(Roles = "Teacher,Admin", AuthenticationSchemes =JwtBearerDefaults.AuthenticationScheme)]

        public async Task<IActionResult> GetSubmission(int id)
        {
            var submissions=await _unitOfWork.ExamAttempts.FindAsync(a=>a.ExamId==id);

            return Ok(submissions);
        }

        // GET ALL EXAMS FOR A COURSE
        [HttpGet("course/{courseId}")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
        public async Task<ActionResult<IEnumerable<ExamResponseDto>>> GetExamsByCourse(int courseId)
        {
            // Filter by CourseId and ensure they are Active using FindAsync for DB-side filtering
            var courseExams = await _unitOfWork.Exams.FindAsync(e => e.CourseId == courseId && e.IsActive);

            return Ok(_mapper.Map<IEnumerable<ExamResponseDto>>(courseExams));
        }
        // GET MY ATTEMPTS (For Disabling Buttons)
        [HttpGet("my-attempts")]
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
        public async Task<IActionResult> GetMyAttempts()
        {
            var studentId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if(string.IsNullOrEmpty(studentId) )
            {
                return Unauthorized();
            }
            // Fetch all attempts for this student
            var attempts = await _unitOfWork.ExamAttempts.FindAsync(a => a.StudentId == studentId);

            // We only need the ExamIds to check against the buttons
            var attemptedExamIds = attempts.Select(a => a.ExamId).ToList();
            return Ok(attemptedExamIds);
        }

        [HttpGet("history")]
        [Authorize(Roles = "Student", AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]

        public async Task<ActionResult<IEnumerable<ExamHistoryDto>>> GetStudentHistory()
        {
            var studentId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(studentId))
            {
                return Unauthorized("User ID not found in token");
            }

            var attempts = await _unitOfWork.ExamAttempts.GetStudentHistoryAsync(studentId);

            var historyDto = _mapper.Map<IEnumerable<ExamHistoryDto>>(attempts);

            return Ok(historyDto);
        }


        [HttpGet("review/{attemptId}")]
        [Authorize(Roles = "Student", AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
        public async Task<ActionResult<ExamReviewDto>> ReviewExam(int attemptId)
        {
            var studentId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(studentId)) return Unauthorized();

            var attempt=await _unitOfWork.ExamAttempts.GetAttemptWithDetailsAsync(attemptId, studentId);

            if (attempt == null)
            {
                return NotFound("Exam attempt not found or you do not have permission.");
            }

                var reviewDto = new ExamReviewDto
                {
                    ExamTitle = attempt.Exam?.Title ?? "Unknown",
                    SubmittedAt = attempt.EndTime??DateTime.UtcNow,
                    ObtainedScore = (int)(attempt.TotalObtainedMarks??0),
                    TotalScore = attempt.Exam?.TotalMarks ?? 0,
                    Questions = (attempt.Details ?? Enumerable.Empty<ExamAttemptDetail>()).Select(d =>
                    {
                        var question = d.Question;
                        var options = question?.Options;
                        return new QuestionReviewDetailDto
                        {
                            QuestionText = question?.QuestionText ?? string.Empty,
                            Marks = question?.Marks ?? 0,
                            Options = string.IsNullOrEmpty(options)
                                ? new List<string>()
                                : Newtonsoft.Json.JsonConvert.DeserializeObject<List<string>>(options) ?? new List<string>(),
                            StudentAnswer = d.StudentAnswer ?? string.Empty,
                            CorrectAnswer = question?.CorrectAnswer ?? string.Empty,
                            IsCorrect = d.IsCorrect
                        };
                    }).ToList()
                };
                return Ok(reviewDto);
        }

        [HttpGet("{examId}/results")]
        [Authorize(Roles = "Teacher,Admin", AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
        public async Task<ActionResult<IEnumerable<ExamResultSummaryDto>>> GetExamResults(int examId)
        {
            // 1. Fetch data
            var attempts = await _unitOfWork.ExamAttempts.GetAttemptsByExamIdAsync(examId);

            if (!attempts.Any())
            {
                return Ok(new List<ExamResultSummaryDto>()); // Return empty list if no one took it
            }

            // 2. Map to DTO
            var results = attempts.Select(a => new ExamResultSummaryDto
            {
                AttemptId = a.Id,
                // Handle null student (e.g., if user was deleted)
                StudentName = a.Student?.FullName ?? "Unknown Student",
                StudentEmail = a.Student?.Email ?? "No Email",
                Score = (int)(a.TotalObtainedMarks ?? 0),
                TotalMarks = a.Exam?.TotalMarks ?? 0,
                SubmittedAt = a.EndTime ?? DateTime.UtcNow
            });

            return Ok(results);
        }

        [HttpGet]
        [Authorize(Roles = "Admin, Teacher, Student", AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]

        public async Task<ActionResult<IEnumerable<ExamResponseDto>>> GetExams([FromQuery] PaginationParams pagination)
        {
            var validFilter = pagination;
            var exams = await _unitOfWork.Exams.GetPagedAsync(validFilter.PageNumber, validFilter.PageSize);

            var totaRecords=await _unitOfWork.Exams.CountAsync();

            var examDtos=_mapper.Map<IEnumerable<ExamResponseDto>>(exams);

            var response=new PagedResponse<ExamResponseDto>(
                
                examDtos,validFilter.PageNumber,
                validFilter.PageSize,
                totaRecords
                 );

            return Ok(response);
        }

    }
}