namespace Application.DTOs.Dashboard;

public class EmployeeDashboardResponseDto
{
    public string EmployeeName { get; set; } = string.Empty;
    public string? Department { get; set; }
    public string? JobTitle { get; set; }
    public int TotalAssignedAssets { get; set; }

    public List<EmployeeDashboardAssetDto> AssignedAssets { get; set; }
        = new List<EmployeeDashboardAssetDto>();
}