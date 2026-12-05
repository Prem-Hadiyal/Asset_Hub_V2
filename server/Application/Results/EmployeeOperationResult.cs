namespace Application.Results;

public class EmployeeOperationResult<T>
{
    public T? Data { get; private set; }
    public string? Error { get; private set; }
    public OperationErrorType? ErrorType { get; private set; }

    public bool IsSuccess => Error is null;

    private EmployeeOperationResult(
        T? data,
        string? error,
        OperationErrorType? errorType)
    {
        Data = data;
        Error = error;
        ErrorType = errorType;
    }

    public static EmployeeOperationResult<T> Success(T data)
    {
        return new EmployeeOperationResult<T>(data, null, null);
    }

    public static EmployeeOperationResult<T> Failure(
        string error,
        OperationErrorType errorType = OperationErrorType.Validation)
    {
        return new EmployeeOperationResult<T>(default, error, errorType);
    }
}