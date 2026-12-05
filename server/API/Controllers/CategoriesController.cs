
using Application.DTOs.Categories;
using Application.Interfaces;
using Application.Results;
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

    // Create Category
    [HttpPost]
    public async Task<IActionResult> Create(
        CreateCategoryRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await _categoryService.CreateAsync(
            request,
            cancellationToken);

        if (!result.IsSuccess)
        {
            return MapErrorResponse(result);
        }

        return Ok(result.Data);
    }

    // Get All Categories
    [HttpGet]
    public async Task<IActionResult> GetAll(
        CancellationToken cancellationToken)
    {
        var categories = await _categoryService.GetAllAsync(
            cancellationToken);

        return Ok(categories);
    }

    // Update Category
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

        if (!result.IsSuccess)
        {
            return MapErrorResponse(result);
        }

        return Ok(result.Data);
    }

    // Deactivate Category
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

    // Activate Category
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

    // Map operation errors to HTTP responses
    private IActionResult MapErrorResponse(
        CategoryOperationResult<CategoryResponseDto> result)
    {
        return result.ErrorType switch
        {
            OperationErrorType.NotFound =>
                NotFound(new { message = result.Error }),

            OperationErrorType.Conflict =>
                Conflict(new { message = result.Error }),

            _ =>
                BadRequest(new { message = result.Error })
        };
    }
}
