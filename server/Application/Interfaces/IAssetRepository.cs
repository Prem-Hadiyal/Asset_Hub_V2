using Domain.Entities;

namespace Application.Interfaces;

public interface IAssetRepository
{
    Task<Asset?> CreateAsync(
        Asset asset,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Asset>> GetAllAsync(
        CancellationToken cancellationToken = default);

    Task<Asset?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default);

    Task<bool> AssetTagExistsAsync(
        string assetTag,
        Guid? excludeId = null,
        CancellationToken cancellationToken = default);

    Task<bool> IsActiveCategoryAsync(
        Guid categoryId,
        CancellationToken cancellationToken = default);

    Task<bool> SaveChangesAsync(
        CancellationToken cancellationToken = default);
}