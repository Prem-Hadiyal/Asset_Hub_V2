
using Application.DTOs.Assets;
using Application.Interfaces;
using Application.Results;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class AssetsController : ControllerBase
{
    private readonly IAssetService _assetService;

    public AssetsController(IAssetService assetService)
    {
        _assetService = assetService;
    }

    // Create Asset
    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] CreateAssetRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await _assetService.CreateAsync(
            request, cancellationToken);

        if (!result.IsSuccess)
        {
            return MapErrorResponse(result);
        }

        return CreatedAtAction(
            nameof(GetById),
            new { id = result.Data!.Id },
            result.Data);
    }

    // Get All Assets
    [HttpGet]
    public async Task<IActionResult> GetAll(
        CancellationToken cancellationToken)
    {
        var assets = await _assetService.GetAllAsync(cancellationToken);

        return Ok(assets);
    }

    // Get Asset By ID
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(
        Guid id,
        CancellationToken cancellationToken)
    {
        var asset = await _assetService.GetByIdAsync(
            id, cancellationToken);

        if (asset is null)
        {
            return NotFound(new
            {
                message = "Asset not found."
            });
        }

        return Ok(asset);
    }

    // Update Asset
    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(
        Guid id,
        [FromBody] UpdateAssetRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await _assetService.UpdateAsync(
            id, request, cancellationToken);

        if (!result.IsSuccess)
        {
            return MapErrorResponse(result);
        }

        return Ok(result.Data);
    }

    // Retire Asset
    [HttpPatch("{id:guid}/retire")]
    public async Task<IActionResult> Retire(
        Guid id,
        CancellationToken cancellationToken)
    {
        var retired = await _assetService.RetireAsync(
            id, cancellationToken);

        if (!retired)
        {
            return Conflict(new
            {
                message = "Only available assets can be retired."
            });
        }

        return Ok(new
        {
            message = "Asset retired successfully."
        });
    }

    // Map operation errors to HTTP responses
    private IActionResult MapErrorResponse(
        AssetOperationResult<AssetResponseDto> result)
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
