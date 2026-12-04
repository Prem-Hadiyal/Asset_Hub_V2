namespace Application.Results;

public class AssetOperationResult<T>
{
    public T? Data { get; private set; }
    public string? Error { get; private set; }

    public bool IsSuccess => Error is null;

    private AssetOperationResult(T? data, string? error)
    {
        Data = data;
        Error = error;
    }

    public static AssetOperationResult<T> Success(T data)
        => new(data, null);

    public static AssetOperationResult<T> Failure(string error)
        => new(default, error);
}