using Application.DTOs.Reports;
using Application.Interfaces;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories;

public class ReportRepository : IReportRepository
{
    private readonly AssetHubDbContext _context;

    public ReportRepository(AssetHubDbContext context)
    {
        _context = context;
    }

    public async Task<List<AssetInventoryReportDto>> GetAssetInventoryReportAsync(
        CancellationToken cancellationToken = default)
    {
        return await _context.Assets
            .AsNoTracking()
            .OrderBy(x => x.AssetTag)
            .Select(x => new AssetInventoryReportDto
            {
                AssetId = x.Id,
                AssetTag = x.AssetTag,
                AssetName = x.Name,
                CategoryName = x.Category.Name,
                Manufacturer = x.Manufacturer,
                Model = x.Model,
                Status = x.Status,
                PurchaseDate = x.PurchaseDate,
                PurchaseCost = x.PurchaseCost
            })
            .ToListAsync(cancellationToken);
    }

    public async Task<List<MaintenanceReportDto>> GetMaintenanceReportAsync(
        CancellationToken cancellationToken = default)
    {
        return await _context.MaintenanceRecords
            .AsNoTracking()
            .OrderByDescending(x => x.ReportedAtUtc)
            .Select(x => new MaintenanceReportDto
            {
                MaintenanceId = x.Id,
                AssetTag = x.Asset.AssetTag,
                AssetName = x.Asset.Name,
                ProblemDescription = x.ProblemDescription,
                WorkPerformed = x.WorkPerformed,
                ServiceProvider = x.ServiceProvider,
                Cost = x.Cost,
                ReportedAtUtc = x.ReportedAtUtc,
                CompletedAtUtc = x.CompletedAtUtc,
                IsCompleted = x.IsCompleted
            })
            .ToListAsync(cancellationToken);
    }
}