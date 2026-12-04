using System.ComponentModel.DataAnnotations;

namespace Application.DTOs.Assignments;

public class CreateAssignmentRequestDto
{
    [Required]
    public Guid AssetId { get; set; }

    [Required]
    public Guid EmployeeId { get; set; }

    [MaxLength(1000)]
    public string? Notes { get; set; }
}