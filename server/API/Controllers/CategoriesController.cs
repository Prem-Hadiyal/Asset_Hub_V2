using Application.DTOs.Categories;
using Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class CategoriesController : ControllerBase
{
    private readonly ICategoryService _categoryService;

    public CategoriesController(ICategoryService categoryService)
    {
        _categoryService = categoryService;
    }

    [HttpPost]
    public async Task<IActionResult> Create(
        CreateCategoryRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await _categoryService.CreateAsync(
            request,
            cancellationToken);

        if (result is null)
        {
            return Conflict(new
            {
                message = "A category with this name already exists."
            });
        }

        return Ok(result);
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        CancellationToken cancellationToken)
    {
        var categories = await _categoryService.GetAllAsync(
            cancellationToken);

        return Ok(categories);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(
        Guid id,
        UpdateCategoryRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await _categoryService.UpdateAsync(
            id,
            request,
            cancellationToken);

        if (result is null)
        {
            return NotFound(new
            {
                message = "Category not found, inactive, or name already exists."
            });
        }

        return Ok(result);
    }

    [HttpPatch("{id:guid}/deactivate")]
    public async Task<IActionResult> Deactivate(
        Guid id,
        CancellationToken cancellationToken)
    {
        var result = await _categoryService.DeactivateAsync(
            id,
            cancellationToken);

        if (!result)
        {
            return NotFound(new
            {
                message = "Category not found or already inactive."
            });
        }

        return NoContent();
    }

    [HttpPatch("{id:guid}/activate")]
    public async Task<IActionResult> Activate(
        Guid id,
        CancellationToken cancellationToken)
    {
        var result = await _categoryService.ActivateAsync(
            id,
            cancellationToken);

        if (!result)
        {
            return NotFound(new
            {
                message = "Category not found or already active."
            });
        }

        return Ok(new
        {
            message = "Category activated successfully."
        });
    }
}