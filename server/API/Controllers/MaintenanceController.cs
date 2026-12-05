
using Application.DTOs.Maintenance;
using Application.Interfaces;
using Application.Results;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class MaintenanceController : ControllerBase
{
    private readonly IMaintenanceService _maintenanceService;

    public MaintenanceController(IMaintenanceService maintenanceService)
    {
        _maintenanceService = maintenanceService;
    }

    // Start maintenance
    [HttpPost]
    public async Task<IActionResult> Start(
        CreateMaintenanceRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await _maintenanceService.StartAsync(
            request, cancellationToken);

        if (!result.IsSuccess)
        {
            return MapErrorResponse(result);
        }

        return Ok(result.Data);
    }

    // Get all maintenance records
    [HttpGet]
    public async Task<IActionResult> GetAll(
        CancellationToken cancellationToken)
    {
        var records = await _maintenanceService.GetAllAsync(cancellationToken);

        return Ok(records);
    }

    // Get maintenance record by ID
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetById(
        Guid id,
        CancellationToken cancellationToken)
    {
        var result = await _maintenanceService.GetByIdAsync(
            id, cancellationToken);

        if (!result.IsSuccess)
        {
            return MapErrorResponse(result);
        }

        return Ok(result.Data);
    }

    // Complete maintenance
    [HttpPatch("{id:guid}/complete")]
    public async Task<IActionResult> Complete(
        Guid id,
        CompleteMaintenanceRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await _maintenanceService.CompleteAsync(
            id, request, cancellationToken);

        if (!result.IsSuccess)
        {
            return MapErrorResponse(result);
        }

        return Ok(result.Data);
    }

    // Map operation errors to HTTP responses
    private IActionResult MapErrorResponse(
        MaintenanceOperationResult<MaintenanceResponseDto> result)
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
