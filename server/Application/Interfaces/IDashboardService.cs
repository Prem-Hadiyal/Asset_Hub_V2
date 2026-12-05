using Application.DTOs.Dashboard;

namespace Application.Interfaces;

public interface IDashboardService
{
    Task<AdminDashboardResponseDto> GetAdminDashboardAsync(
        CancellationToken cancellationToken = default);

    Task<EmployeeDashboardResponseDto> GetEmployeeDashboardAsync(
        Guid userId,
        CancellationToken cancellationToken = default);
}