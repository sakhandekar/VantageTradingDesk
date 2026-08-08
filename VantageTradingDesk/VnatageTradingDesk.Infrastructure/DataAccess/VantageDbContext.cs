using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using VantageTradingDesk.Infrastructure.Models;

namespace VantageTradingDesk.Infrastructure.DataAccess;

public partial class VantageDbContext : DbContext
{
    //public VantageDbContext()
    //{
    //}

    public VantageDbContext(DbContextOptions<VantageDbContext> options)
        : base(options)
    {
    }

    public virtual DbSet<EodPrice> EodPrices { get; set; }

    public virtual DbSet<Security> Securities { get; set; }

    public virtual DbSet<Trade> Trades { get; set; }

    public virtual DbSet<Trader> Traders { get; set; }

    public virtual DbSet<VwTradeLedger> VwTradeLedgers { get; set; }

//    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
//#warning To protect potentially sensitive information in your connection string, you should move it out of source code. You can avoid scaffolding the connection string by using the Name= syntax to read it from configuration - see https://go.microsoft.com/fwlink/?linkid=2131148. For more guidance on storing connection strings, see https://go.microsoft.com/fwlink/?LinkId=723263.
//        => optionsBuilder.UseSqlServer("Server=192.168.0.13\\sqlexpress,49753 ; Database=MyDB_sk; User Id = sa; Password = sa@12345678; TrustServerCertificate=true;");

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<EodPrice>(entity =>
        {
            entity.HasKey(e => new { e.SecurityId, e.PriceDate });

            entity.ToTable("EOD_Prices");

            entity.Property(e => e.SecurityId)
                .HasMaxLength(50)
                .HasColumnName("SecurityID");

            entity.HasOne(d => d.Security).WithMany(p => p.EodPrices)
                .HasForeignKey(d => d.SecurityId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_EODPrices_Security");
        });

        modelBuilder.Entity<Security>(entity =>
        {
            entity.Property(e => e.SecurityId)
                .HasMaxLength(50)
                .HasColumnName("SecurityID");
            entity.Property(e => e.AssetClass).HasMaxLength(100);
            entity.Property(e => e.Category).HasMaxLength(100);
            entity.Property(e => e.CouponRatePct).HasMaxLength(50);
            entity.Property(e => e.FaceValue).HasColumnType("decimal(18, 2)");
            entity.Property(e => e.SecurityName).HasMaxLength(100);
            entity.Property(e => e.StartPrice).HasColumnType("decimal(18, 4)");
        });

        modelBuilder.Entity<Trade>(entity =>
        {
            entity.HasKey(e => e.TradeId).HasName("PK_VantageTradingDesk_CaseStudy_Data.xlsx - Trades");

            entity.HasIndex(e => new { e.SecurityId, e.TradeDate }, "IX_Trades_SecurityId_TradeDate");

            entity.Property(e => e.TradeId)
                .ValueGeneratedNever()
                .HasColumnName("TradeID");
            entity.Property(e => e.BuySell).HasMaxLength(50);
            entity.Property(e => e.Price).HasColumnType("decimal(18, 4)");
            entity.Property(e => e.SecurityId)
                .HasMaxLength(50)
                .HasColumnName("SecurityID");
            entity.Property(e => e.TraderId).HasColumnName("TraderID");

            entity.HasOne(d => d.Security).WithMany(p => p.Trades)
                .HasForeignKey(d => d.SecurityId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_trades_Security");

            entity.HasOne(d => d.Trader).WithMany(p => p.Trades)
                .HasForeignKey(d => d.TraderId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_trades_Trader");
        });

        modelBuilder.Entity<Trader>(entity =>
        {
            entity.Property(e => e.TraderId)
                .ValueGeneratedNever()
                .HasColumnName("TraderID");
            entity.Property(e => e.Desk).HasMaxLength(100);
            entity.Property(e => e.TraderName).HasMaxLength(100);
        });

        modelBuilder.Entity<VwTradeLedger>(entity =>
        {
            entity
                .HasNoKey()
                .ToView("vw_TradeLedger");

            entity.Property(e => e.AssetClass).HasMaxLength(100);
            entity.Property(e => e.BuySell).HasMaxLength(50);
            entity.Property(e => e.Category).HasMaxLength(100);
            entity.Property(e => e.Price).HasColumnType("decimal(18, 4)");
            entity.Property(e => e.SecurityId)
                .HasMaxLength(50)
                .HasColumnName("SecurityID");
            entity.Property(e => e.SecurityName).HasMaxLength(100);
            entity.Property(e => e.TradeId).HasColumnName("TradeID");
            entity.Property(e => e.TraderId).HasColumnName("TraderID");
            entity.Property(e => e.TraderName).HasMaxLength(100);
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
