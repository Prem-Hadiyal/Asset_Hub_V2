using Application.DTOs.Employees;

namespace Application.Interfaces;

public interface IEmployeeService
{
    Task<EmployeeResponseDto?> CreateAsync(
        CreateEmployeeRequestDto request,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<EmployeeResponseDto>> GetAllAsync(
        CancellationToken cancellationToken = default);

    Task<EmployeeResponseDto?> GetMyProfileAsync(
        Guid userId,
        CancellationToken cancellationToken = default);
}