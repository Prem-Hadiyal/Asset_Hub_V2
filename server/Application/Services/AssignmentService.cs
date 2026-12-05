
using Application.DTOs.Assignments;
using Application.Interfaces;
using Application.Results;
using Domain.Entities;
using Domain.Enums;

namespace Application.Services;

public class AssignmentService : IAssignmentService
{
    private readonly IAssignmentRepository _assignmentRepository;

    public AssignmentService(IAssignmentRepository assignmentRepository)
    {
        _assignmentRepository = assignmentRepository;
    }

    // Assign Asset to Employee
    public async Task<AssignmentOperationResult<AssignmentResponseDto>> AssignAsync(
        CreateAssignmentRequestDto request,
        Guid assignedByUserId,
        CancellationToken cancellationToken = default)
    {
        var asset = await _assignmentRepository.GetAssetForAssignmentAsync(
            request.AssetId, cancellationToken);

        if (asset is null)
        {
            return AssignmentOperationResult<AssignmentResponseDto>
                .Failure(
                    "Asset not found.",
                    OperationErrorType.NotFound
                );
        }

        if (asset.Status != AssetStatus.Available)
        {
            return AssignmentOperationResult<AssignmentResponseDto>
                .Failure(
                    "Asset is not available for assignment.",
                    OperationErrorType.Conflict
                );
        }

        var employee = await _assignmentRepository.GetEmployeeForAssignmentAsync(
            request.EmployeeId, cancellationToken);

        if (employee is null)
        {
            return AssignmentOperationResult<AssignmentResponseDto>
                .Failure(
                    "Employee not found.",
                    OperationErrorType.NotFound
                );
        }

        if (!employee.User.IsActive)
        {
            return AssignmentOperationResult<AssignmentResponseDto>
                .Failure(
                    "Inactive employees cannot receive assets.",
                    OperationErrorType.Conflict
                );
        }

        asset.Status = AssetStatus.Assigned;

        var assignment = new AssetAssignment
        {
            AssetId = asset.Id,
            Asset = asset,
            EmployeeId = employee.Id,
            Employee = employee,
            AssignedByUserId = assignedByUserId,
            AssignedAtUtc = DateTime.UtcNow,
            Notes = request.Notes?.Trim()
        };

        await _assignmentRepository.CreateAsync(
            assignment, cancellationToken);

        return AssignmentOperationResult<AssignmentResponseDto>.Success(
            MapToDto(assignment));
    }

    // Get All Assignments
    public async Task<IReadOnlyList<AssignmentResponseDto>> GetAllAsync(
        CancellationToken cancellationToken = default)
    {
        var assignments = await _assignmentRepository.GetAllAsync(
            cancellationToken);

        return assignments.Select(MapToDto).ToList();
    }

    // Return Assigned Asset
    public async Task<AssignmentOperationResult<AssignmentResponseDto>> ReturnAsync(
        Guid assignmentId,
        CancellationToken cancellationToken = default)
    {
        var assignment = await _assignmentRepository.GetByIdAsync(
            assignmentId, cancellationToken);

        if (assignment is null)
        {
            return AssignmentOperationResult<AssignmentResponseDto>
                .Failure(
                    "Assignment not found.",
                    OperationErrorType.NotFound
                );
        }

        if (assignment.ReturnedAtUtc.HasValue)
        {
            return AssignmentOperationResult<AssignmentResponseDto>
                .Failure(
                    "This asset has already been returned.",
                    OperationErrorType.Conflict
                );
        }

        assignment.ReturnedAtUtc = DateTime.UtcNow;
        assignment.Asset.Status = AssetStatus.Available;

        await _assignmentRepository.SaveChangesAsync(cancellationToken);

        return AssignmentOperationResult<AssignmentResponseDto>.Success(
            MapToDto(assignment));
    }

    // Get Employee's Active Assignments
    public async Task<IReadOnlyList<AssignmentResponseDto>> GetMyActiveAssignmentsAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        var assignments = await _assignmentRepository.GetMyActiveAssignmentsAsync(
            userId, cancellationToken);

        return assignments.Select(MapToDto).ToList();
    }

    // Get Employee's Assignment History
    public async Task<IReadOnlyList<AssignmentResponseDto>> GetMyAssignmentHistoryAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        var assignments = await _assignmentRepository.GetMyAssignmentHistoryAsync(
            userId, cancellationToken);

        return assignments.Select(MapToDto).ToList();
    }

    // Map Entity to Response DTO
    private static AssignmentResponseDto MapToDto(AssetAssignment assignment)
    {
        return new AssignmentResponseDto
        {
            Id = assignment.Id,

            AssetId = assignment.AssetId,
            AssetTag = assignment.Asset.AssetTag,
            AssetName = assignment.Asset.Name,

            EmployeeId = assignment.EmployeeId,
            EmployeeName = $"{assignment.Employee.FirstName} {assignment.Employee.LastName}",
            EmployeeEmail = assignment.Employee.User.Email,

            AssignedByUserId = assignment.AssignedByUserId,

            AssignedAtUtc = assignment.AssignedAtUtc,
            ReturnedAtUtc = assignment.ReturnedAtUtc,

            Notes = assignment.Notes
        };
    }
}
