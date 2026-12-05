namespace Application.DTOs.Dashboard;

public class AdminDashboardResponseDto
{
    public int TotalAssets { get; set; }

    public int AvailableAssets { get; set; }

    public int AssignedAssets { get; set; }

    public int UnderMaintenanceAssets { get; set; }

    public int RetiredAssets { get; set; }

    public int TotalEmployees { get; set; }

    public int ActiveEmployees { get; set; }

    public int PendingMaintenance { get; set; }
}