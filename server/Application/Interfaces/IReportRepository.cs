using Application.DTOs.Reports;

namespace Application.Interfaces;

public interface IReportRepository
{
    Task<List<AssetInventoryReportDto>> GetAssetInventoryReportAsync(
        CancellationToken cancellationToken = default);

    Task<List<MaintenanceReportDto>> GetMaintenanceReportAsync(
        CancellationToken cancellationToken = default);
}