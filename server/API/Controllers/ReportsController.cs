using Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class ReportsController : ControllerBase
{
    private readonly IReportService _reportService;

    public ReportsController(IReportService reportService)
    {
        _reportService = reportService;
    }

    [HttpGet("assets")]
    public async Task<IActionResult> GetAssetInventoryReport(
        CancellationToken cancellationToken)
    {
        var report = await _reportService.GetAssetInventoryReportAsync(
            cancellationToken);

        return Ok(report);
    }

    [HttpGet("maintenance")]
    public async Task<IActionResult> GetMaintenanceReport(
        CancellationToken cancellationToken)
    {
        var report = await _reportService.GetMaintenanceReportAsync(
            cancellationToken);

        return Ok(report);
    }
}