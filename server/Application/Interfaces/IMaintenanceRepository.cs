using Domain.Entities;

namespace Application.Interfaces;

public interface IMaintenanceRepository
{
    Task<Asset?> GetAssetByIdAsync(
        Guid assetId,
        CancellationToken cancellationToken = default);

    Task CreateAsync(
        MaintenanceRecord record,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<MaintenanceRecord>> GetAllAsync(
        CancellationToken cancellationToken = default);

    Task<MaintenanceRecord?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default);

    Task SaveChangesAsync(
        CancellationToken cancellationToken = default);
}