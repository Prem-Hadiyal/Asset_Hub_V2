using Application.DTOs.Dashboard;

namespace Application.Interfaces;

public interface IDashboardRepository
{
    Task<AdminDashboardResponseDto> GetAdminDashboardAsync(
        CancellationToken cancellationToken = default);

    Task<EmployeeDashboardResponseDto> GetEmployeeDashboardAsync(
        Guid userId,
        CancellationToken cancellationToken = default);
}