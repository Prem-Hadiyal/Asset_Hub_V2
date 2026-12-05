using Application.DTOs.Dashboard;
using Application.Interfaces;
using Domain.Enums;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories;

public class DashboardRepository : IDashboardRepository
{
    private readonly AssetHubDbContext _context;

    public DashboardRepository(AssetHubDbContext context)
    {
        _context = context;
    }

    public async Task<AdminDashboardResponseDto> GetAdminDashboardAsync(
        CancellationToken cancellationToken = default)
    {
        var dashboard = new AdminDashboardResponseDto
        {
            TotalAssets = await _context.Assets.CountAsync(cancellationToken),
            AvailableAssets = await _context.Assets.CountAsync(
                x => x.Status == AssetStatus.Available, cancellationToken),
            AssignedAssets = await _context.Assets.CountAsync(
                x => x.Status == AssetStatus.Assigned, cancellationToken),
            UnderMaintenanceAssets = await _context.Assets.CountAsync(
                x => x.Status == AssetStatus.UnderMaintenance, cancellationToken),
            RetiredAssets = await _context.Assets.CountAsync(
                x => x.Status == AssetStatus.Retired, cancellationToken),
            TotalEmployees = await _context.Employees.CountAsync(cancellationToken),
            ActiveEmployees = await _context.Employees.CountAsync(
                x => x.User.IsActive, cancellationToken),
            PendingMaintenance = await _context.MaintenanceRecords.CountAsync(
                x => !x.IsCompleted, cancellationToken)
        };

        return dashboard;
    }

    public async Task<EmployeeDashboardResponseDto> GetEmployeeDashboardAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        var employee = await _context.Employees
            .AsNoTracking()
            .Where(x => x.UserId == userId && x.User.IsActive)
            .Select(x => new EmployeeDashboardResponseDto
            {
                EmployeeName = x.FirstName + " " + x.LastName,
                Department = x.Department,
                JobTitle = x.JobTitle,

                AssignedAssets = x.AssetAssignments
                    .Where(a => a.ReturnedAtUtc == null)
                    .Select(a => new EmployeeDashboardAssetDto
                    {
                        AssetId = a.AssetId,
                        AssetTag = a.Asset.AssetTag,
                        AssetName = a.Asset.Name,
                        CategoryName = a.Asset.Category.Name,
                        AssignedAtUtc = a.AssignedAtUtc
                    })
                    .ToList()
            })
            .FirstOrDefaultAsync(cancellationToken);

        if (employee == null)
        {
            throw new KeyNotFoundException("Employee profile not found.");
        }

        employee.TotalAssignedAssets = employee.AssignedAssets.Count;

        return employee;
    }
}