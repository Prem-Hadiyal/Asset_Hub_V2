namespace Domain.Entities;

public class AssetAssignment
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid AssetId { get; set; }
    public Guid EmployeeId { get; set; }
    public Guid AssignedByUserId { get; set; }
    public DateTime AssignedAtUtc { get; set; } = DateTime.UtcNow;
    public DateTime? ReturnedAtUtc { get; set; }
    public string? Notes { get; set; }
    // Navigation Properties
    public Asset Asset { get; set; } = null!;
    public Employee Employee { get; set; } = null!;
    public AppUser AssignedByUser { get; set; } = null!;
}
