using Application.DTOs.Employees;
using Application.Interfaces;
using Application.Results;
using Domain.Entities;
using Domain.Enums;

namespace Application.Services;

public class EmployeeService : IEmployeeService
{
    private readonly IEmployeeRepository _employeeRepository;
    private readonly IPasswordHasher _passwordHasher;

    public EmployeeService(
        IEmployeeRepository employeeRepository,
        IPasswordHasher passwordHasher)
    {
        _employeeRepository = employeeRepository;
        _passwordHasher = passwordHasher;
    }

    public async Task<EmployeeOperationResult<EmployeeResponseDto>> CreateAsync(
        CreateEmployeeRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var email = request.Email.Trim().ToLowerInvariant();

        var passwordHash = _passwordHasher.HashPassword(request.Password);

        var user = new AppUser
        {
            Email = email,
            PasswordHash = passwordHash,
            Role = UserRole.Employee,
            IsActive = true
        };

        var employee = new Employee
        {
            UserId = user.Id,
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim(),
            Department = request.Department?.Trim(),
            JobTitle = request.JobTitle?.Trim(),
            PhoneNumber = request.PhoneNumber?.Trim(),
            User = user
        };

        user.Employee = employee;

        var createdEmployee = await _employeeRepository.CreateAsync(
            user,
            employee,
            cancellationToken);

        if (createdEmployee is null)
        {
            return EmployeeOperationResult<EmployeeResponseDto>.Failure(
                "An account with this email already exists.",
                OperationErrorType.Conflict);
        }

        return EmployeeOperationResult<EmployeeResponseDto>.Success(
            MapToDto(createdEmployee));
    }

    public async Task<IReadOnlyList<EmployeeResponseDto>> GetAllAsync(
        CancellationToken cancellationToken = default)
    {
        var employees = await _employeeRepository.GetAllAsync(
            cancellationToken);

        return employees.Select(MapToDto).ToList();
    }

    public async Task<EmployeeResponseDto?> GetMyProfileAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        var employee = await _employeeRepository.GetByUserIdAsync(
            userId,
            cancellationToken);

        return employee is null
            ? null
            : MapToDto(employee);
    }

    private static EmployeeResponseDto MapToDto(Employee employee)
    {
        return new EmployeeResponseDto
        {
            Id = employee.Id,
            Email = employee.User.Email,
            FirstName = employee.FirstName,
            LastName = employee.LastName,
            Department = employee.Department,
            JobTitle = employee.JobTitle,
            PhoneNumber = employee.PhoneNumber,
            CreatedAtUtc = employee.CreatedAtUtc,
            IsActive = employee.User.IsActive
        };
    }
}