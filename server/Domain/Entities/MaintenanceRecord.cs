namespace Domain.Entities;

public class MaintenanceRecord
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid AssetId { get; set; }
    public string ProblemDescription { get; set; } = string.Empty;
    public string? WorkPerformed { get; set; }
    public string? ServiceProvider { get; set; }
    public decimal? Cost { get; set; }
    public DateTime ReportedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAtUtc { get; set; }
    public bool IsCompleted { get; set; }
    public string? Notes { get; set; }
    // Navigation Property
    public Asset Asset { get; set; } = null!;
}
