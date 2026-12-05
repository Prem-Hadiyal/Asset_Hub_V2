
using Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence;

public class AssetHubDbContext : DbContext
{
    public AssetHubDbContext(DbContextOptions<AssetHubDbContext> options)
        : base(options) { }

    // Database Tables
    public DbSet<AppUser> AppUsers => Set<AppUser>();
    public DbSet<Employee> Employees => Set<Employee>();
    public DbSet<AssetCategory> AssetCategories => Set<AssetCategory>();
    public DbSet<Asset> Assets => Set<Asset>();
    public DbSet<AssetAssignment> AssetAssignments => Set<AssetAssignment>();
    public DbSet<MaintenanceRecord> MaintenanceRecords => Set<MaintenanceRecord>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // AppUser Configuration
        modelBuilder.Entity<AppUser>(entity =>
        {
            entity.HasKey(x => x.Id);

            entity.Property(x => x.Email)
                .IsRequired()
                .HasMaxLength(256);

            entity.HasIndex(x => x.Email).IsUnique();

            entity.Property(x => x.PasswordHash)
                .IsRequired();

            entity.Property(x => x.Role)
                .HasConversion<int>();
        });

        // Employee Configuration
        modelBuilder.Entity<Employee>(entity =>
        {
            entity.HasKey(x => x.Id);

            entity.Property(x => x.FirstName)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(x => x.LastName)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(x => x.Department)
                .HasMaxLength(100);

            entity.Property(x => x.JobTitle)
                .HasMaxLength(100);

            entity.Property(x => x.PhoneNumber)
                .HasMaxLength(20);

            entity.HasOne(x => x.User)
                .WithOne(x => x.Employee)
                .HasForeignKey<Employee>(x => x.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasIndex(x => x.UserId).IsUnique();
        });

        // AssetCategory Configuration
        modelBuilder.Entity<AssetCategory>(entity =>
        {
            entity.HasKey(x => x.Id);

            entity.Property(x => x.Name)
                .IsRequired()
                .HasMaxLength(100);

            entity.Property(x => x.Description)
                .HasMaxLength(500);

            entity.HasIndex(x => x.Name).IsUnique();
        });

        // Asset Configuration
        modelBuilder.Entity<Asset>(entity =>
        {
            entity.HasKey(x => x.Id);

            entity.Property(x => x.AssetTag)
                .IsRequired()
                .HasMaxLength(50);

            entity.HasIndex(x => x.AssetTag).IsUnique();

            entity.Property(x => x.Name)
                .IsRequired()
                .HasMaxLength(150);

            entity.Property(x => x.SerialNumber)
                .HasMaxLength(100);

            entity.Property(x => x.Manufacturer)
                .HasMaxLength(100);

            entity.Property(x => x.Model)
                .HasMaxLength(100);

            entity.Property(x => x.Description)
                .HasMaxLength(1000);

            entity.Property(x => x.PurchaseCost)
                .HasPrecision(18, 2);

            entity.Property(x => x.Status)
                .HasConversion<int>();

            // Optimistic Concurrency
            entity.Property(x => x.RowVersion)
                .IsRowVersion();

            entity.HasOne(x => x.Category)
                .WithMany(x => x.Assets)
                .HasForeignKey(x => x.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // AssetAssignment Configuration
        modelBuilder.Entity<AssetAssignment>(entity =>
        {
            entity.HasKey(x => x.Id);

            entity.Property(x => x.Notes)
                .HasMaxLength(1000);

            entity.HasOne(x => x.Asset)
                .WithMany(x => x.Assignments)
                .HasForeignKey(x => x.AssetId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(x => x.Employee)
                .WithMany(x => x.AssetAssignments)
                .HasForeignKey(x => x.EmployeeId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(x => x.AssignedByUser)
                .WithMany(x => x.CreatedAssignments)
                .HasForeignKey(x => x.AssignedByUserId)
                .OnDelete(DeleteBehavior.Restrict);

            // Only one active assignment per asset
            entity.HasIndex(x => x.AssetId)
                .IsUnique()
                .HasFilter("[ReturnedAtUtc] IS NULL");

            entity.HasIndex(x => x.EmployeeId);
        });

        // MaintenanceRecord Configuration
        modelBuilder.Entity<MaintenanceRecord>(entity =>
        {
            entity.HasKey(x => x.Id);

            entity.Property(x => x.ProblemDescription)
                .IsRequired()
                .HasMaxLength(1000);

            entity.Property(x => x.WorkPerformed)
                .HasMaxLength(2000);

            entity.Property(x => x.ServiceProvider)
                .HasMaxLength(200);

            entity.Property(x => x.Cost)
                .HasPrecision(18, 2);

            entity.Property(x => x.Notes)
                .HasMaxLength(1000);

            entity.HasOne(x => x.Asset)
                .WithMany(x => x.MaintenanceRecords)
                .HasForeignKey(x => x.AssetId)
                .OnDelete(DeleteBehavior.Restrict);
        });
    }
}
