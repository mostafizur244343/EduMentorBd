using EduMentorBD.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace EduMentorBD.ViewComponents
{
    public class DepartmentMenuViewComponent : ViewComponent
    {
        private readonly IUnitOfWork _unitOfWork;

        public DepartmentMenuViewComponent(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork;
        }

        public async Task<IViewComponentResult> InvokeAsync()
        {
            var departments = await _unitOfWork.Departments.GetAllAsync();
            return View(departments);
        }
    }
}
