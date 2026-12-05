
using Application.DTOs.Categories;
using Application.Interfaces;
using Application.Results;
using Domain.Entities;

namespace Application.Services;

public class CategoryService : ICategoryService
{
    private readonly ICategoryRepository _categoryRepository;

    public CategoryService(ICategoryRepository categoryRepository)
    {
        _categoryRepository = categoryRepository;
    }

    // Create Category
    public async Task<CategoryOperationResult<CategoryResponseDto>> CreateAsync(
        CreateCategoryRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var name = request.Name.Trim();

        if (await _categoryRepository.NameExistsAsync(
                name,
                cancellationToken: cancellationToken))
        {
            return CategoryOperationResult<CategoryResponseDto>
                .Failure(
                    "A category with this name already exists.",
                    OperationErrorType.Conflict
                );
        }

        var category = new AssetCategory
        {
            Name = name,
            Description = request.Description?.Trim(),
            IsActive = true
        };

        var createdCategory = await _categoryRepository.CreateAsync(
            category,
            cancellationToken);

        if (createdCategory is null)
        {
            throw new InvalidOperationException(
                "Category creation failed."
            );
        }

        return CategoryOperationResult<CategoryResponseDto>
            .Success(MapToDto(createdCategory));
    }

    // Get All Categories
    public async Task<IReadOnlyList<CategoryResponseDto>> GetAllAsync(
        CancellationToken cancellationToken = default)
    {
        var categories = await _categoryRepository.GetAllAsync(
            cancellationToken);

        return categories.Select(MapToDto).ToList();
    }

    // Update Category
    public async Task<CategoryOperationResult<CategoryResponseDto>> UpdateAsync(
        Guid id,
        UpdateCategoryRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var category = await _categoryRepository.GetByIdAsync(
            id,
            cancellationToken);

        if (category is null || !category.IsActive)
        {
            return CategoryOperationResult<CategoryResponseDto>
                .Failure(
                    "Category not found or inactive.",
                    OperationErrorType.NotFound
                );
        }

        var name = request.Name.Trim();

        if (await _categoryRepository.NameExistsAsync(
                name,
                id,
                cancellationToken))
        {
            return CategoryOperationResult<CategoryResponseDto>
                .Failure(
                    "A category with this name already exists.",
                    OperationErrorType.Conflict
                );
        }

        category.Name = name;
        category.Description = request.Description?.Trim();

        var updated = await _categoryRepository.UpdateAsync(
            category,
            cancellationToken);

        if (!updated)
        {
            throw new InvalidOperationException(
                "Category update failed."
            );
        }

        return CategoryOperationResult<CategoryResponseDto>
            .Success(MapToDto(category));
    }

    // Deactivate Category
    public async Task<bool> DeactivateAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var category = await _categoryRepository.GetByIdAsync(
            id,
            cancellationToken);

        if (category is null || !category.IsActive)
        {
            return false;
        }

        return await _categoryRepository.DeactivateAsync(
            category,
            cancellationToken);
    }

    // Activate Category
    public async Task<bool> ActivateAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var category = await _categoryRepository.GetByIdAsync(
            id,
            cancellationToken);

        if (category is null || category.IsActive)
        {
            return false;
        }

        return await _categoryRepository.ActivateAsync(
            category,
            cancellationToken);
    }

    // Map Entity to Response DTO
    private static CategoryResponseDto MapToDto(
        AssetCategory category)
    {
        return new CategoryResponseDto
        {
            Id = category.Id,
            Name = category.Name,
            Description = category.Description,
            IsActive = category.IsActive,
            CreatedAtUtc = category.CreatedAtUtc
        };
    }
}
