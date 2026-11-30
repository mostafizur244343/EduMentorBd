using EduMentorBD.Application.DTOs.Courses;
using FluentValidation;

namespace EduMentorBD.Application.Validators
{
    public class CourseCreateValidator : AbstractValidator<CourseCreateDto>
    {
        public CourseCreateValidator()
        {
            RuleFor(x => x.Title).NotEmpty().MaximumLength(100);
            RuleFor(x => x.Code).NotEmpty().MinimumLength(3);
            RuleFor(x => x.Price).GreaterThanOrEqualTo(0).WithMessage("Price cannot be negative.");
            RuleFor(x => x.Description).NotEmpty();

            // Validate image extension if needed
            RuleFor(x => x.Thumbnail).Must(file => file == null || file.Length < 2 * 1024 * 1024)
                .WithMessage("File size must be less than 2MB");
        }

    }
}