using System.Data;
using Application.Interfaces;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;

namespace Infrastructure.Persistence.Repositories;

public class AuthRepository : IAuthRepository
{
    private readonly AssetHubDbContext _context;
    public AuthRepository(AssetHubDbContext context)
    {
        _context = context;
    }

    public async Task<AppUser?> RegisterFirstAdminAsync(string email, string passwordHash,
        CancellationToken cancellationToken = default)
    {
        await using var transaction =
            await _context.Database.BeginTransactionAsync(
                IsolationLevel.ReadCommitted, cancellationToken
            );

        // Database-level lock prevents multiple first Admin registrations.
        var connection = _context.Database.GetDbConnection();
        await using var command = connection.CreateCommand();
        command.Transaction = transaction.GetDbTransaction();

        command.CommandText = """
            DECLARE @result int;

            EXEC @result = sys.sp_getapplock
                @Resource = N'AssetHub_FirstAdmin_Registration',
                @LockMode = 'Exclusive',
                @LockOwner = 'Transaction',
                @LockTimeout = 10000;

            SELECT @result;
            """;

        var lockResult = Convert.ToInt32(
            await command.ExecuteScalarAsync(cancellationToken)
        );

        if (lockResult < 0)
        {
            throw new InvalidOperationException(
                "Could not acquire the first registration lock."
            );
        }

        // Check whether any user already exists.
        var hasUsers = await _context.AppUsers.AnyAsync(cancellationToken);

        if (hasUsers)
        {
            await transaction.CommitAsync(cancellationToken);
            return null;
        }

        var admin = new AppUser
        {
            Email = email,
            PasswordHash = passwordHash,
            Role = UserRole.Admin,
            IsActive = true
        };

        _context.AppUsers.Add(admin);
        await _context.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return admin;
    }

    public async Task<AppUser?> GetByEmailAsync(string email, CancellationToken cancellationToken = default)
    {
        return await _context.AppUsers.AsNoTracking().FirstOrDefaultAsync(
            x => x.Email == email, cancellationToken
        );
    }
}