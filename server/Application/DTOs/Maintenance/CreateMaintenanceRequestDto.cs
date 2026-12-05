using System.ComponentModel.DataAnnotations;

namespace Application.DTOs.Maintenance;

public class CreateMaintenanceRequestDto
{
    [Required]
    public Guid AssetId { get; set; }

    [Required]
    [MaxLength(1000)]
    public string ProblemDescription { get; set; } = string.Empty;

    [MaxLength(200)]
    public string? ServiceProvider { get; set; }

    [MaxLength(1000)]
    public string? Notes { get; set; }
}