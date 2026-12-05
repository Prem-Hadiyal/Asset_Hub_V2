
using Application.DTOs.Maintenance;
using Application.Interfaces;
using Application.Results;
using Domain.Entities;
using Domain.Enums;

namespace Application.Services;

public class MaintenanceService : IMaintenanceService
{
    private readonly IMaintenanceRepository _maintenanceRepository;

    public MaintenanceService(IMaintenanceRepository maintenanceRepository)
    {
        _maintenanceRepository = maintenanceRepository;
    }

    // Start Maintenance
    public async Task<MaintenanceOperationResult<MaintenanceResponseDto>> StartAsync(
        CreateMaintenanceRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var asset = await _maintenanceRepository.GetAssetByIdAsync(
            request.AssetId, cancellationToken);

        if (asset is null)
        {
            return MaintenanceOperationResult<MaintenanceResponseDto>
                .Failure(
                    "Asset not found.",
                    OperationErrorType.NotFound
                );
        }

        if (asset.Status != AssetStatus.Available)
        {
            return MaintenanceOperationResult<MaintenanceResponseDto>
                .Failure(
                    "Only available assets can be sent for maintenance.",
                    OperationErrorType.Conflict
                );
        }

        if (string.IsNullOrWhiteSpace(request.ProblemDescription))
        {
            return MaintenanceOperationResult<MaintenanceResponseDto>
                .Failure(
                    "Problem description is required.",
                    OperationErrorType.Validation
                );
        }

        asset.Status = AssetStatus.UnderMaintenance;

        var record = new MaintenanceRecord
        {
            AssetId = asset.Id,
            Asset = asset,
            ProblemDescription = request.ProblemDescription.Trim(),
            ServiceProvider = request.ServiceProvider?.Trim(),
            Notes = request.Notes?.Trim(),
            ReportedAtUtc = DateTime.UtcNow,
            IsCompleted = false
        };

        await _maintenanceRepository.CreateAsync(record, cancellationToken);

        return MaintenanceOperationResult<MaintenanceResponseDto>.Success(
            MapToDto(record));
    }

    // Get All Maintenance Records
    public async Task<IReadOnlyList<MaintenanceResponseDto>> GetAllAsync(
        CancellationToken cancellationToken = default)
    {
        var records = await _maintenanceRepository.GetAllAsync(cancellationToken);

        return records.Select(MapToDto).ToList();
    }

    // Get Maintenance By ID
    public async Task<MaintenanceOperationResult<MaintenanceResponseDto>> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var record = await _maintenanceRepository.GetByIdAsync(
            id, cancellationToken);

        if (record is null)
        {
            return MaintenanceOperationResult<MaintenanceResponseDto>
                .Failure(
                    "Maintenance record not found.",
                    OperationErrorType.NotFound
                );
        }

        return MaintenanceOperationResult<MaintenanceResponseDto>.Success(
            MapToDto(record));
    }

    // Complete Maintenance
    public async Task<MaintenanceOperationResult<MaintenanceResponseDto>> CompleteAsync(
        Guid id,
        CompleteMaintenanceRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var record = await _maintenanceRepository.GetByIdAsync(
            id, cancellationToken);

        if (record is null)
        {
            return MaintenanceOperationResult<MaintenanceResponseDto>
                .Failure(
                    "Maintenance record not found.",
                    OperationErrorType.NotFound
                );
        }

        if (record.IsCompleted)
        {
            return MaintenanceOperationResult<MaintenanceResponseDto>
                .Failure(
                    "Maintenance is already completed.",
                    OperationErrorType.Conflict
                );
        }

        if (string.IsNullOrWhiteSpace(request.WorkPerformed))
        {
            return MaintenanceOperationResult<MaintenanceResponseDto>
                .Failure(
                    "Work performed description is required.",
                    OperationErrorType.Validation
                );
        }

        record.WorkPerformed = request.WorkPerformed.Trim();
        record.Cost = request.Cost;
        record.Notes = request.Notes?.Trim();
        record.CompletedAtUtc = DateTime.UtcNow;
        record.IsCompleted = true;

        record.Asset.Status = AssetStatus.Available;

        await _maintenanceRepository.SaveChangesAsync(cancellationToken);

        return MaintenanceOperationResult<MaintenanceResponseDto>.Success(
            MapToDto(record));
    }

    // Map Entity to Response DTO
    private static MaintenanceResponseDto MapToDto(MaintenanceRecord record)
    {
        return new MaintenanceResponseDto
        {
            Id = record.Id,

            AssetId = record.AssetId,
            AssetTag = record.Asset.AssetTag,
            AssetName = record.Asset.Name,

            ProblemDescription = record.ProblemDescription,
            WorkPerformed = record.WorkPerformed,

            ServiceProvider = record.ServiceProvider,
            Cost = record.Cost,

            ReportedAtUtc = record.ReportedAtUtc,
            CompletedAtUtc = record.CompletedAtUtc,

            IsCompleted = record.IsCompleted,

            Notes = record.Notes
        };
    }
}
