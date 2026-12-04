
using Application.Interfaces;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories;

public class AssetRepository : IAssetRepository
{
    private readonly AssetHubDbContext _context;

    public AssetRepository(AssetHubDbContext context)
    {
        _context = context;
    }

    public async Task<Asset?> CreateAsync(
        Asset asset,
        CancellationToken cancellationToken = default)
    {
        await _context.Assets.AddAsync(asset, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);

        return await _context.Assets
            .Include(a => a.Category)
            .FirstOrDefaultAsync(
                a => a.Id == asset.Id,
                cancellationToken);
    }

    public async Task<IReadOnlyList<Asset>> GetAllAsync(
        CancellationToken cancellationToken = default)
    {
        return await _context.Assets
            .AsNoTracking()
            .Include(a => a.Category)
            .OrderByDescending(a => a.CreatedAtUtc)
            .ToListAsync(cancellationToken);
    }

    public async Task<Asset?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        return await _context.Assets
            .Include(a => a.Category)
            .FirstOrDefaultAsync(
                a => a.Id == id,
                cancellationToken);
    }

    public async Task<bool> AssetTagExistsAsync(
        string assetTag,
        Guid? excludeId = null,
        CancellationToken cancellationToken = default)
    {
        var query = _context.Assets
            .Where(a => a.AssetTag == assetTag);

        if (excludeId.HasValue)
        {
            query = query.Where(a => a.Id != excludeId.Value);
        }

        return await query.AnyAsync(cancellationToken);
    }

    public async Task<bool> IsActiveCategoryAsync(
        Guid categoryId,
        CancellationToken cancellationToken = default)
    {
        return await _context.AssetCategories
            .AnyAsync(
                c => c.Id == categoryId && c.IsActive,
                cancellationToken);
    }

    public async Task<bool> SaveChangesAsync(
        CancellationToken cancellationToken = default)
    {
        return await _context.SaveChangesAsync(cancellationToken) > 0;
    }
}
