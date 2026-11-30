using System.ComponentModel.DataAnnotations;

public class DepartmentDto
{
    public int Id { get; set; }
    [Required(ErrorMessage = "Department Name is required")]
    [StringLength(50)]
    public string Name { get; set; } = string.Empty;
    public int? CategoryId { get; set; }
    
}