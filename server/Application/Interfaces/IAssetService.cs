using Application.DTOs.Assets;
using Application.Results;

namespace Application.Interfaces;

public interface IAssetService
{
    Task<AssetOperationResult<AssetResponseDto>> CreateAsync(
        CreateAssetRequestDto request,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<AssetResponseDto>> GetAllAsync(
        CancellationToken cancellationToken = default);

    Task<AssetResponseDto?> GetByIdAsync(
        Guid id,
        CancellationToken cancellationToken = default);

    Task<AssetOperationResult<AssetResponseDto>> UpdateAsync(
        Guid id,
        UpdateAssetRequestDto request,
        CancellationToken cancellationToken = default);

    Task<bool> RetireAsync(
        Guid id,
        CancellationToken cancellationToken = default);
}