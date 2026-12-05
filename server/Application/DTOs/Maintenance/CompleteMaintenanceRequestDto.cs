using System.ComponentModel.DataAnnotations;

namespace Application.DTOs.Maintenance;

public class CompleteMaintenanceRequestDto
{
    [Required]
    [MaxLength(2000)]
    public string WorkPerformed { get; set; } = string.Empty;

    [Range(0, 9999999999999999.99)]
    public decimal? Cost { get; set; }

    [MaxLength(1000)]
    public string? Notes { get; set; }
}