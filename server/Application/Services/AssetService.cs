
using Application.DTOs.Assets;
using Application.Interfaces;
using Application.Results;
using Domain.Entities;
using Domain.Enums;

namespace Application.Services;

public class AssetService : IAssetService
{
    private readonly IAssetRepository _repository;

    public AssetService(IAssetRepository repository)
    {
        _repository = repository;
    }

    // Create Asset
    public async Task<AssetOperationResult<AssetResponseDto>> CreateAsync(
        CreateAssetRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var assetTag = request.AssetTag.Trim().ToUpperInvariant();

        if (!await _repository.IsActiveCategoryAsync(
                request.CategoryId, cancellationToken))
        {
            return AssetOperationResult<AssetResponseDto>
                .Failure(
                    "The selected category does not exist or is inactive.",
                    OperationErrorType.Validation
                );
        }

        if (await _repository.AssetTagExistsAsync(
                assetTag, null, cancellationToken))
        {
            return AssetOperationResult<AssetResponseDto>
                .Failure(
                    "An asset with this Asset Tag already exists.",
                    OperationErrorType.Conflict
                );
        }

        var asset = new Asset
        {
            CategoryId = request.CategoryId,
            AssetTag = assetTag,
            Name = request.Name.Trim(),
            SerialNumber = Clean(request.SerialNumber),
            Manufacturer = Clean(request.Manufacturer),
            Model = Clean(request.Model),
            Description = Clean(request.Description),
            PurchaseDate = request.PurchaseDate,
            PurchaseCost = request.PurchaseCost,
            Status = AssetStatus.Available
        };

        var created = await _repository.CreateAsync(
            asset, cancellationToken);

        if (created is null)
        {
            throw new InvalidOperationException(
                "Asset creation failed."
            );
        }

        return AssetOperationResult<AssetResponseDto>
            .Success(MapToResponse(created));
    }

    // Get All Assets
    public async Task<IReadOnlyList<AssetResponseDto>> GetAllAsync(
        CancellationToken cancellationToken = default)
    {
        var assets = await _repository.GetAllAsync(cancellationToken);

        return assets.Select(MapToResponse).ToList();
    }

    // Get Asset By ID
    public async Task<AssetResponseDto?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var asset = await _repository.GetByIdAsync(
            id, cancellationToken);

        return asset is null ? null : MapToResponse(asset);
    }

    // Update Asset
    public async Task<AssetOperationResult<AssetResponseDto>> UpdateAsync(
        Guid id,
        UpdateAssetRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var asset = await _repository.GetByIdAsync(
            id, cancellationToken);

        if (asset is null)
        {
            return AssetOperationResult<AssetResponseDto>
                .Failure(
                    "Asset not found.",
                    OperationErrorType.NotFound
                );
        }

        if (asset.Status == AssetStatus.Retired)
        {
            return AssetOperationResult<AssetResponseDto>
                .Failure(
                    "A retired asset cannot be updated.",
                    OperationErrorType.Conflict
                );
        }

        if (!await _repository.IsActiveCategoryAsync(
                request.CategoryId, cancellationToken))
        {
            return AssetOperationResult<AssetResponseDto>
                .Failure(
                    "The selected category does not exist or is inactive.",
                    OperationErrorType.Validation
                );
        }

        var assetTag = request.AssetTag.Trim().ToUpperInvariant();

        if (await _repository.AssetTagExistsAsync(
                assetTag, id, cancellationToken))
        {
            return AssetOperationResult<AssetResponseDto>
                .Failure(
                    "An asset with this Asset Tag already exists.",
                    OperationErrorType.Conflict
                );
        }

        asset.CategoryId = request.CategoryId;
        asset.AssetTag = assetTag;
        asset.Name = request.Name.Trim();
        asset.SerialNumber = Clean(request.SerialNumber);
        asset.Manufacturer = Clean(request.Manufacturer);
        asset.Model = Clean(request.Model);
        asset.Description = Clean(request.Description);
        asset.PurchaseDate = request.PurchaseDate;
        asset.PurchaseCost = request.PurchaseCost;

        await _repository.SaveChangesAsync(cancellationToken);

        var updatedAsset = await _repository.GetByIdAsync(
            id, cancellationToken);

        if (updatedAsset is null)
        {
            return AssetOperationResult<AssetResponseDto>
                .Failure(
                    "Asset not found.",
                    OperationErrorType.NotFound
                );
        }

        return AssetOperationResult<AssetResponseDto>
            .Success(MapToResponse(updatedAsset));
    }

    // Retire Asset
    public async Task<bool> RetireAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var asset = await _repository.GetByIdAsync(
            id, cancellationToken);

        if (asset is null)
        {
            throw new KeyNotFoundException("Asset not found.");
        }

        if (asset.Status != AssetStatus.Available)
        {
            return false;
        }

        asset.Status = AssetStatus.Retired;

        await _repository.SaveChangesAsync(cancellationToken);

        return true;
    }

    // Clean optional string values
    private static string? Clean(string? value)
    {
        return string.IsNullOrWhiteSpace(value)
            ? null
            : value.Trim();
    }

    // Map Entity to Response DTO
    private static AssetResponseDto MapToResponse(Asset asset)
    {
        return new AssetResponseDto
        {
            Id = asset.Id,
            CategoryId = asset.CategoryId,
            CategoryName = asset.Category.Name,
            AssetTag = asset.AssetTag,
            Name = asset.Name,
            SerialNumber = asset.SerialNumber,
            Manufacturer = asset.Manufacturer,
            Model = asset.Model,
            Description = asset.Description,
            PurchaseDate = asset.PurchaseDate,
            PurchaseCost = asset.PurchaseCost,
            Status = asset.Status.ToString(),
            CreatedAtUtc = asset.CreatedAtUtc
        };
    }
}
