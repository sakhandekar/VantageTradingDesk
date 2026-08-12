
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.EntityFrameworkCore;
using Serilog;
using Serilog.Events;
using VantageTradingDesk.Application.Services;
using VantageTradingDesk.Infrastructure.DataAccess;
using VantageTradingDesk.Infrastructure.Repository.TradeRepository;

namespace VantageTradingDesk.Api
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);

            Log.Logger = new LoggerConfiguration()
            .MinimumLevel.Information()
            // Suppress framework noise
            .MinimumLevel.Override("Microsoft", LogEventLevel.Warning)
            .MinimumLevel.Override("Microsoft.AspNetCore", LogEventLevel.Warning)
            .MinimumLevel.Override("Microsoft.EntityFrameworkCore", LogEventLevel.Warning)
            .MinimumLevel.Override("VantageTradingDesk", LogEventLevel.Information)
            // Output 1: Console
            .WriteTo.Console(outputTemplate: "[{Timestamp:HH:mm:ss} {Level:u3}] {Message:lj}{NewLine}{Exception}")
            // Output 2: Daily Log File
            .WriteTo.File(
                path: "logs/vantage-.log",
                rollingInterval: RollingInterval.Day,
                outputTemplate: "{Timestamp:yyyy-MM-dd HH:mm:ss.fff zzz} [{Level:u3}] {Message:lj}{NewLine}{Exception}")
            .CreateLogger();

            builder.Host.UseSerilog();

            // Add services to the container.

            builder.Services.AddControllers();
            builder.Services.AddDbContext<VantageDbContext>(options => options.UseSqlServer(builder.Configuration.GetConnectionString("VantageDbString")));


            // Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
            builder.Services.AddEndpointsApiExplorer();
            builder.Services.AddSwaggerGen();
            builder.Services.AddScoped<ITradeRepository, TradeRepository>();
            builder.Services.AddScoped<PositionService>();
            builder.Services.AddScoped<TradeBlotterService>();
            builder.Services.AddScoped<SecurityService>();


            builder.Services.AddCors(o => o.AddPolicy("Dev", p =>
            p.WithOrigins("http://localhost:5173").AllowAnyMethod().AllowAnyHeader()));



            var app = builder.Build();
            //Console.WriteLine("Got conn string" + builder.Configuration.GetConnectionString("VantageDbString"));

            app.UseExceptionHandler(errApp => errApp.Run(async context =>
            {
                var exceptionHandlerPathFeature = context.Features.Get<IExceptionHandlerPathFeature>();
                var logger = context.RequestServices.GetRequiredService<ILogger<Program>>();
                logger.LogError(exceptionHandlerPathFeature?.Error, "Unhandled exception on {Path}", context.Request.Path);

                context.Response.StatusCode = 500;
                context.Response.ContentType = "application/json";
                await context.Response.WriteAsJsonAsync(new { error = "An unexpected error occurred." });
            }));

            // Configure the HTTP request pipeline.
            if (app.Environment.IsDevelopment())
            {
                app.UseSwagger();
                app.UseSwaggerUI();
            }

            app.UseCors("Dev");

            app.UseHttpsRedirection();

            app.UseAuthorization();


            app.MapControllers();

            //app.Run();

            try
            {
                app.Run();
            }
            finally
            {
                Log.CloseAndFlush();
            }
        }
    }
}
