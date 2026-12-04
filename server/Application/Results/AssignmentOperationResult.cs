namespace Application.Results;

public class AssignmentOperationResult<T>
{
    public T? Data { get; private set; }

    public string? Error { get; private set; }

    public bool IsSuccess => Error is null;

    private AssignmentOperationResult(T? data, string? error)
    {
        Data = data;
        Error = error;
    }

    public static AssignmentOperationResult<T> Success(T data)
        => new(data, null);

    public static AssignmentOperationResult<T> Failure(string error)
        => new(default, error);
}