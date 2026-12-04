using Application.DTOs.Categories;
using Application.Interfaces;
using Domain.Entities;

namespace Application.Services;

public class CategoryService : ICategoryService
{
    private readonly ICategoryRepository _categoryRepository;

    public CategoryService(ICategoryRepository categoryRepository)
    {
        _categoryRepository = categoryRepository;
    }

    public async Task<CategoryResponseDto?> CreateAsync(
        CreateCategoryRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var name = request.Name.Trim();

        var nameExists = await _categoryRepository.NameExistsAsync(
            name,
            cancellationToken: cancellationToken);

        if (nameExists)
            return null;

        var category = new AssetCategory
        {
            Name = name,
            Description = request.Description?.Trim(),
            IsActive = true
        };

        var createdCategory = await _categoryRepository.CreateAsync(
            category,
            cancellationToken);

        return createdCategory is null
            ? null
            : MapToDto(createdCategory);
    }

    public async Task<IReadOnlyList<CategoryResponseDto>> GetAllAsync(
        CancellationToken cancellationToken = default)
    {
        var categories = await _categoryRepository.GetAllAsync(
            cancellationToken);

        return categories.Select(MapToDto).ToList();
    }

    public async Task<CategoryResponseDto?> UpdateAsync(
        Guid id,
        UpdateCategoryRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var category = await _categoryRepository.GetByIdAsync(
            id,
            cancellationToken);

        if (category is null || !category.IsActive)
            return null;

        var name = request.Name.Trim();

        var nameExists = await _categoryRepository.NameExistsAsync(
            name,
            id,
            cancellationToken);

        if (nameExists)
            return null;

        category.Name = name;
        category.Description = request.Description?.Trim();

        var updated = await _categoryRepository.UpdateAsync(
            category,
            cancellationToken);

        return updated ? MapToDto(category) : null;
    }

    public async Task<bool> DeactivateAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var category = await _categoryRepository.GetByIdAsync(
            id,
            cancellationToken);

        if (category is null || !category.IsActive)
            return false;

        return await _categoryRepository.DeactivateAsync(
            category,
            cancellationToken);
    }

    public async Task<bool> ActivateAsync(
        Guid id,
        CancellationToken cancellationToken = default)
    {
        var category = await _categoryRepository.GetByIdAsync(
            id,
            cancellationToken);

        if (category is null || category.IsActive)
            return false;

        return await _categoryRepository.ActivateAsync(
            category,
            cancellationToken);
    }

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