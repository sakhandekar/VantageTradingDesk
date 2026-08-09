
using Microsoft.EntityFrameworkCore;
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

            // Add services to the container.

            builder.Services.AddControllers();
            builder.Services.AddDbContext<VantageDbContext>(options => options.UseSqlServer(builder.Configuration.GetConnectionString("VantageDbString")));


            // Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
            builder.Services.AddEndpointsApiExplorer();
            builder.Services.AddSwaggerGen();
            builder.Services.AddScoped<ITradeRepository, TradeRepository>();
            builder.Services.AddScoped<PositionService>();
            builder.Services.AddScoped<TradeBlotterService>();

            builder.Services.AddCors(o => o.AddPolicy("Dev", p =>
            p.WithOrigins("http://localhost:5173").AllowAnyMethod().AllowAnyHeader()));



            var app = builder.Build();
            Console.WriteLine("Got conn string" + builder.Configuration.GetConnectionString("VantageDbString"));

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

            app.Run();
        }
    }
}
