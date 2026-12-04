using Domain.Entities;

namespace Application.Interfaces;

public interface ICategoryRepository
{
    Task<AssetCategory?> CreateAsync(
        AssetCategory category,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<AssetCategory>> GetAllAsync(
        CancellationToken cancellationToken = default);

    Task<AssetCategory?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default);

    Task<bool> NameExistsAsync(
        string name,
        Guid? excludeId = null,
        CancellationToken cancellationToken = default);

    Task<bool> UpdateAsync(
        AssetCategory category,
        CancellationToken cancellationToken = default);

    Task<bool> DeactivateAsync(
        AssetCategory category,
        CancellationToken cancellationToken = default);

    Task<bool> ActivateAsync(
        AssetCategory category,
        CancellationToken cancellationToken = default);
}