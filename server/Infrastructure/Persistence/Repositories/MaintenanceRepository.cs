using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories;

public class MaintenanceRepository : IMaintenanceRepository
{
    private readonly AssetHubDbContext _context;

    public MaintenanceRepository(AssetHubDbContext context)
    {
        _context = context;
    }

    public async Task<Asset?> GetAssetByIdAsync(
        Guid assetId,
        CancellationToken cancellationToken = default)
    {
        return await _context.Assets
            .FirstOrDefaultAsync(
                x => x.Id == assetId,
                cancellationToken);
    }

    public async Task CreateAsync(
        MaintenanceRecord record,
        CancellationToken cancellationToken = default)
    {
        _context.MaintenanceRecords.Add(record);

        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<MaintenanceRecord>> GetAllAsync(
        CancellationToken cancellationToken = default)
    {
        return await _context.MaintenanceRecords
            .AsNoTracking()
            .Include(x => x.Asset)
            .OrderByDescending(x => x.ReportedAtUtc)
            .ToListAsync(cancellationToken);
    }

    public async Task<MaintenanceRecord?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        return await _context.MaintenanceRecords
            .Include(x => x.Asset)
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);
    }

    public async Task SaveChangesAsync(
        CancellationToken cancellationToken = default)
    {
        await _context.SaveChangesAsync(cancellationToken);
    }
}