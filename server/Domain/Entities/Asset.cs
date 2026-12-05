
using Domain.Enums;

namespace Domain.Entities;

public class Asset
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid CategoryId { get; set; }
    public string AssetTag { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? SerialNumber { get; set; }
    public string? Manufacturer { get; set; }
    public string? Model { get; set; }
    public string? Description { get; set; }
    public DateTime? PurchaseDate { get; set; }
    public decimal? PurchaseCost { get; set; }
    public AssetStatus Status { get; set; } = AssetStatus.Available;
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;

    // SQL Server concurrency token
    public byte[] RowVersion { get; set; } = Array.Empty<byte>();

    // Navigation Properties
    public AssetCategory Category { get; set; } = null!;

    public ICollection<AssetAssignment> Assignments { get; set; }
        = new List<AssetAssignment>();

    public ICollection<MaintenanceRecord> MaintenanceRecords { get; set; }
        = new List<MaintenanceRecord>();
}
