
using Application.DTOs.Assets;
using Application.Interfaces;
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

    [HttpPost]
    public async Task<IActionResult> Create(
        [FromBody] CreateAssetRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await _assetService.CreateAsync(
            request, cancellationToken);

        if (!result.IsSuccess)
        {
            return result.Error switch
            {
                "DuplicateAssetTag" => Conflict(new
                {
                    message = "An asset with this Asset Tag already exists."
                }),

                "AssetCreationFailed" => StatusCode(500, new
                {
                    message = "Asset creation failed."
                }),

                _ => BadRequest(new
                {
                    message = "The selected category does not exist or is inactive."
                })
            };
        }

        return CreatedAtAction(
            nameof(GetById),
            new { id = result.Data!.Id },
            result.Data);
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        CancellationToken cancellationToken)
    {
        var assets = await _assetService.GetAllAsync(cancellationToken);

        return Ok(assets);
    }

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
            return result.Error switch
            {
                "AssetNotFound" => NotFound(new
                {
                    message = "Asset not found."
                }),

                "DuplicateAssetTag" => Conflict(new
                {
                    message = "An asset with this Asset Tag already exists."
                }),

                "RetiredAssetCannotBeUpdated" => Conflict(new
                {
                    message = "A retired asset cannot be updated."
                }),

                _ => BadRequest(new
                {
                    message = "The selected category does not exist or is inactive."
                })
            };
        }

        return Ok(result.Data);
    }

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
                message = "Asset not found or cannot be retired. Only available assets can be retired."
            });
        }

        return Ok(new
        {
            message = "Asset retired successfully."
        });
    }
}
