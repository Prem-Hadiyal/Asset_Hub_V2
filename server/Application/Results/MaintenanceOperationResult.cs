
namespace Application.Results;

public class MaintenanceOperationResult<T>
{
    public T? Data { get; private set; }

    public string? Error { get; private set; }

    public OperationErrorType? ErrorType { get; private set; }

    public bool IsSuccess => Error is null;

    private MaintenanceOperationResult(
        T? data,
        string? error,
        OperationErrorType? errorType)
    {
        Data = data;
        Error = error;
        ErrorType = errorType;
    }

    public static MaintenanceOperationResult<T> Success(T data)
        => new(data, null, null);

    public static MaintenanceOperationResult<T> Failure(
        string error,
        OperationErrorType errorType = OperationErrorType.Validation)
        => new(default, error, errorType);
}
