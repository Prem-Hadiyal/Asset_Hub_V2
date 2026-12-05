namespace Application.DTOs.Maintenance;

public class MaintenanceResponseDto
{
    public Guid Id { get; set; }

    public Guid AssetId { get; set; }
    public string AssetTag { get; set; } = string.Empty;
    public string AssetName { get; set; } = string.Empty;

    public string ProblemDescription { get; set; } = string.Empty;
    public string? WorkPerformed { get; set; }

    public string? ServiceProvider { get; set; }

    public decimal? Cost { get; set; }

    public DateTime ReportedAtUtc { get; set; }
    public DateTime? CompletedAtUtc { get; set; }

    public bool IsCompleted { get; set; }

    public string? Notes { get; set; }
}