using EduMentorBD.Application.DTOs.Lessons;
using FluentValidation;

namespace EduMentorBD.Application.Validators
{
    public class LessonCreateValidator : AbstractValidator<LessonCreateDto>
    {
        public LessonCreateValidator()
        {
            RuleFor(x => x.Title).NotEmpty().MaximumLength(150);
            RuleFor(x => x.SectionId).NotEmpty();
            // Optional: Ensure VideoUrl is a valid link
            RuleFor(x => x.VideoUrl).Must(uri => Uri.TryCreate(uri, UriKind.Absolute, out _))
                .When(x => !string.IsNullOrEmpty(x.VideoUrl))
                .WithMessage("Please provide a valid URL.");
        }
    }
}