
using System.Security.Claims;
using Application.DTOs.Assignments;
using Application.Interfaces;
using Application.Results;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AssignmentsController : ControllerBase
{
    private readonly IAssignmentService _assignmentService;

    public AssignmentsController(IAssignmentService assignmentService)
    {
        _assignmentService = assignmentService;
    }

    // Admin: Assign asset to employee
    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Assign(
        CreateAssignmentRequestDto request,
        CancellationToken cancellationToken)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out var adminUserId))
        {
            return Unauthorized();
        }

        var result = await _assignmentService.AssignAsync(
            request, adminUserId, cancellationToken);

        if (!result.IsSuccess)
        {
            return MapErrorResponse(result);
        }

        return Ok(result.Data);
    }

    // Admin: View all assignments and history
    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAll(
        CancellationToken cancellationToken)
    {
        var assignments = await _assignmentService.GetAllAsync(
            cancellationToken);

        return Ok(assignments);
    }

    // Admin: Return assigned asset
    [HttpPatch("{id:guid}/return")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Return(
        Guid id,
        CancellationToken cancellationToken)
    {
        var result = await _assignmentService.ReturnAsync(
            id, cancellationToken);

        if (!result.IsSuccess)
        {
            return MapErrorResponse(result);
        }

        return Ok(result.Data);
    }

    // Employee: View own currently assigned assets
    [HttpGet("my")]
    [Authorize(Roles = "Employee")]
    public async Task<IActionResult> GetMyActiveAssignments(
        CancellationToken cancellationToken)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out var employeeUserId))
        {
            return Unauthorized();
        }

        var assignments = await _assignmentService.GetMyActiveAssignmentsAsync(
            employeeUserId, cancellationToken);

        return Ok(assignments);
    }

    // Employee: View own assignment history
    [HttpGet("my/history")]
    [Authorize(Roles = "Employee")]
    public async Task<IActionResult> GetMyAssignmentHistory(
        CancellationToken cancellationToken)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userId, out var employeeUserId))
        {
            return Unauthorized();
        }

        var assignments = await _assignmentService.GetMyAssignmentHistoryAsync(
            employeeUserId, cancellationToken);

        return Ok(assignments);
    }

    // Map operation errors to HTTP responses
    private IActionResult MapErrorResponse(
        AssignmentOperationResult<AssignmentResponseDto> result)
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
