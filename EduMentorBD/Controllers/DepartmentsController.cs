using AutoMapper;
using EduMentorBD.Application.Interfaces;
using EduMentorBD.Domain.Entities;
using Microsoft.AspNetCore.Mvc;

[Route("api/[controller]")]
[ApiController]
public class DepartmentsController : ControllerBase
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IMapper _mapper;

    public DepartmentsController(IUnitOfWork unitOfWork, IMapper mapper)
    {
        _unitOfWork = unitOfWork;
        _mapper = mapper;
    }


    // Goal: Only Admins can create new departments
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] DepartmentDto dto)
    {
        if(!ModelState.IsValid) return BadRequest(ModelState);

        var dept = _mapper.Map<Department>(dto);
        await _unitOfWork.Departments.AddAsync(dept);
        await _unitOfWork.CompleteAsync();

        return Ok(new {Message="Department Created Successfully", dept.Id});
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var depts = await _unitOfWork.Departments.GetAllAsync();
        var dtos=_mapper.Map<IEnumerable<DepartmentDto>>(depts);
        return Ok(dtos);
    }
}