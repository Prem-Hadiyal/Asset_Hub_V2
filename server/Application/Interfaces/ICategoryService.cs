
using Application.DTOs.Categories;
using Application.Results;

namespace Application.Interfaces;

public interface ICategoryService
{
    Task<CategoryOperationResult<CategoryResponseDto>> CreateAsync(
        CreateCategoryRequestDto request,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<CategoryResponseDto>> GetAllAsync(
        CancellationToken cancellationToken = default);

    Task<CategoryOperationResult<CategoryResponseDto>> UpdateAsync(
        Guid id,
        UpdateCategoryRequestDto request,
        CancellationToken cancellationToken = default);

    Task<bool> DeactivateAsync(
        Guid id,
        CancellationToken cancellationToken = default);

    Task<bool> ActivateAsync(
        Guid id,
        CancellationToken cancellationToken = default);
}
