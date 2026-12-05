using Application.DTOs.Employees;
using Application.Results;

namespace Application.Interfaces;

public interface IEmployeeService
{
    Task<EmployeeOperationResult<EmployeeResponseDto>> CreateAsync(
        CreateEmployeeRequestDto request,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<EmployeeResponseDto>> GetAllAsync(
        CancellationToken cancellationToken = default);

    Task<EmployeeResponseDto?> GetMyProfileAsync(
        Guid userId,
        CancellationToken cancellationToken = default);
}