using Application.DTOs.Assignments;
using Application.Results;

namespace Application.Interfaces;

public interface IAssignmentService
{
    Task<AssignmentOperationResult<AssignmentResponseDto>> AssignAsync(
        CreateAssignmentRequestDto request,
        Guid assignedByUserId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<AssignmentResponseDto>> GetAllAsync(
        CancellationToken cancellationToken = default);

    Task<AssignmentOperationResult<AssignmentResponseDto>> ReturnAsync(
        Guid assignmentId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<AssignmentResponseDto>> GetMyActiveAssignmentsAsync(
        Guid userId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<AssignmentResponseDto>> GetMyAssignmentHistoryAsync(
        Guid userId,
        CancellationToken cancellationToken = default);
}