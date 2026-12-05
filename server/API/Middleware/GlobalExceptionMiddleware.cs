
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace API.Middleware;

public class GlobalExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<GlobalExceptionMiddleware> _logger;

    public GlobalExceptionMiddleware(
        RequestDelegate next,
        ILogger<GlobalExceptionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception exception)
        {
            if (context.RequestAborted.IsCancellationRequested)
                return;

            _logger.LogError(
                exception,
                "An unhandled exception occurred. TraceId: {TraceId}",
                context.TraceIdentifier
            );

            await HandleExceptionAsync(context, exception);
        }
    }

    private static async Task HandleExceptionAsync(
        HttpContext context,
        Exception exception)
    {
        var (statusCode, title, detail) = exception switch
        {
            DbUpdateConcurrencyException =>
                (
                    StatusCodes.Status409Conflict,
                    "Concurrency conflict",
                    "This record was modified by another request. Please refresh and try again."
                ),

            _ when IsUniqueConstraintViolation(exception) =>
                (
                    StatusCodes.Status409Conflict,
                    "Conflict",
                    "A record with the same unique value already exists."
                ),

            KeyNotFoundException =>
                (
                    StatusCodes.Status404NotFound,
                    "Resource not found",
                    exception.Message
                ),

            ArgumentException =>
                (
                    StatusCodes.Status400BadRequest,
                    "Invalid request",
                    exception.Message
                ),

            UnauthorizedAccessException =>
                (
                    StatusCodes.Status403Forbidden,
                    "Forbidden",
                    "You are not allowed to perform this action."
                ),

            _ =>
                (
                    StatusCodes.Status500InternalServerError,
                    "Internal server error",
                    "An unexpected error occurred."
                )
        };

        context.Response.Clear();
        context.Response.StatusCode = statusCode;

        var problem = new ProblemDetails
        {
            Status = statusCode,
            Title = title,
            Detail = detail,
            Instance = context.Request.Path
        };

        problem.Extensions["traceId"] = context.TraceIdentifier;

        await context.Response.WriteAsJsonAsync(problem);
    }

    private static bool IsUniqueConstraintViolation(Exception exception)
    {
        for (
            var current = exception;
            current is not null;
            current = current.InnerException)
        {
            if (current is SqlException sqlException &&
                (sqlException.Number == 2601 ||
                 sqlException.Number == 2627))
            {
                return true;
            }
        }

        return false;
    }
}
