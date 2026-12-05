using Application.DTOs.Reports;
using Application.Interfaces;

namespace Application.Services;

public class ReportService : IReportService
{
    private readonly IReportRepository _reportRepository;

    public ReportService(IReportRepository reportRepository)
    {
        _reportRepository = reportRepository;
    }

    public async Task<List<AssetInventoryReportDto>> GetAssetInventoryReportAsync(
        CancellationToken cancellationToken = default)
    {
        return await _reportRepository.GetAssetInventoryReportAsync(
            cancellationToken);
    }

    public async Task<List<MaintenanceReportDto>> GetMaintenanceReportAsync(
        CancellationToken cancellationToken = default)
    {
        return await _reportRepository.GetMaintenanceReportAsync(
            cancellationToken);
    }
}