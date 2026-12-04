using System.Security.Claims;
using Application.DTOs.Employees;
using Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EmployeesController : ControllerBase
{
    private readonly IEmployeeService _employeeService;

    public EmployeesController(IEmployeeService employeeService)
    {
        _employeeService = employeeService;
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create(
        CreateEmployeeRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await _employeeService.CreateAsync(
            request,
            cancellationToken);

        if (result is null)
        {
            return Conflict(new
            {
                message = "An account with this email already exists."
            });
        }

        return Ok(result);
    }

    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAll(
        CancellationToken cancellationToken)
    {
        var employees = await _employeeService.GetAllAsync(
            cancellationToken);

        return Ok(employees);
    }

    [HttpGet("me")]
    [Authorize(Roles = "Employee")]
    public async Task<IActionResult> GetMyProfile(
        CancellationToken cancellationToken)
    {
        var userIdValue = User.FindFirstValue(
            ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userIdValue, out var userId))
        {
            return Unauthorized();
        }

        var employee = await _employeeService.GetMyProfileAsync(
            userId,
            cancellationToken);

        if (employee is null)
        {
            return NotFound(new
            {
                message = "Employee profile not found."
            });
        }

        return Ok(employee);
    }
}