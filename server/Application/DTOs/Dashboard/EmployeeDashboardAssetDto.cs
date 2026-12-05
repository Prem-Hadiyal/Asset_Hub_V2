namespace Application.DTOs.Dashboard;

public class EmployeeDashboardAssetDto
{
    public Guid AssetId { get; set; }
    public string AssetTag { get; set; } = string.Empty;
    public string AssetName { get; set; } = string.Empty;
    public string CategoryName { get; set; } = string.Empty;
    public DateTime AssignedAtUtc { get; set; }
}