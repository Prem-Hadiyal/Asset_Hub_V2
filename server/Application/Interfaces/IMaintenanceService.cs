using Application.DTOs.Maintenance;
using Application.Results;

namespace Application.Interfaces;

public interface IMaintenanceService
{
    Task<MaintenanceOperationResult<MaintenanceResponseDto>> StartAsync(
        CreateMaintenanceRequestDto request,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<MaintenanceResponseDto>> GetAllAsync(
        CancellationToken cancellationToken = default);

    Task<MaintenanceOperationResult<MaintenanceResponseDto>> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default);

    Task<MaintenanceOperationResult<MaintenanceResponseDto>> CompleteAsync(
        Guid id,
        CompleteMaintenanceRequestDto request,
        CancellationToken cancellationToken = default);
}