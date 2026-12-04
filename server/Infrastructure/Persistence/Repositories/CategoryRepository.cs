using Application.Interfaces;
using Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories;

public class CategoryRepository : ICategoryRepository
{
    private readonly AssetHubDbContext _context;

    public CategoryRepository(AssetHubDbContext context)
    {
        _context = context;
    }

    public async Task<AssetCategory?> CreateAsync(
        AssetCategory category,
        CancellationToken cancellationToken = default)
    {
        await _context.AssetCategories.AddAsync(
            category,
            cancellationToken);

        await _context.SaveChangesAsync(cancellationToken);

        return category;
    }

    public async Task<IReadOnlyList<AssetCategory>> GetAllAsync(
        CancellationToken cancellationToken = default)
    {
        return await _context.AssetCategories
            .AsNoTracking()
            .OrderBy(x => x.Name)
            .ToListAsync(cancellationToken);
    }

    public async Task<AssetCategory?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        return await _context.AssetCategories
            .FirstOrDefaultAsync(
                x => x.Id == id,
                cancellationToken);
    }

    public async Task<bool> NameExistsAsync(
        string name,
        Guid? excludeId = null,
        CancellationToken cancellationToken = default)
    {
        return await _context.AssetCategories
            .AnyAsync(
                x => x.Name == name &&
                     (!excludeId.HasValue || x.Id != excludeId.Value),
                cancellationToken);
    }

    public async Task<bool> UpdateAsync(
        AssetCategory category,
        CancellationToken cancellationToken = default)
    {
        await _context.SaveChangesAsync(cancellationToken);
        return true;
    }

    public async Task<bool> DeactivateAsync(
        AssetCategory category,
        CancellationToken cancellationToken = default)
    {
        category.IsActive = false;

        await _context.SaveChangesAsync(cancellationToken);
        return true;
    }

    public async Task<bool> ActivateAsync(
        AssetCategory category,
        CancellationToken cancellationToken = default)
    {
        category.IsActive = true;

        await _context.SaveChangesAsync(cancellationToken);
        return true;
    }
}