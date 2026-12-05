
namespace Application.Results;

public class CategoryOperationResult<T>
{
    public T? Data { get; private set; }

    public string? Error { get; private set; }

    public OperationErrorType? ErrorType { get; private set; }

    public bool IsSuccess => Error is null;

    private CategoryOperationResult(
        T? data,
        string? error,
        OperationErrorType? errorType)
    {
        Data = data;
        Error = error;
        ErrorType = errorType;
    }

    public static CategoryOperationResult<T> Success(T data)
        => new(data, null, null);

    public static CategoryOperationResult<T> Failure(
        string error,
        OperationErrorType errorType = OperationErrorType.Validation)
        => new(default, error, errorType);
}
