using Application.DTOs.Dashboard;
using Application.Interfaces;

namespace Application.Services;

public class DashboardService : IDashboardService
{
    private readonly IDashboardRepository _dashboardRepository;

    public DashboardService(IDashboardRepository dashboardRepository)
    {
        _dashboardRepository = dashboardRepository;
    }

    public async Task<AdminDashboardResponseDto> GetAdminDashboardAsync(
        CancellationToken cancellationToken = default)
    {
        return await _dashboardRepository.GetAdminDashboardAsync(
            cancellationToken);
    }

    public async Task<EmployeeDashboardResponseDto> GetEmployeeDashboardAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return await _dashboardRepository.GetEmployeeDashboardAsync(
            userId,
            cancellationToken);
    }
}