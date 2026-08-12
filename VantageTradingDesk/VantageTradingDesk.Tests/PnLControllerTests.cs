using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using Moq;
using VantageTradingDesk.Api.Controllers;
using VantageTradingDesk.Api.DTOs;
using VantageTradingDesk.Application.Services;
using VantageTradingDesk.Domain;
using VantageTradingDesk.Domain.enums;
using VantageTradingDesk.Infrastructure.Repository.TradeRepository;
using Xunit;

namespace VantageTradingDesk.Tests
{
    public class PnLControllerTests
    {
        private (PnLController controller, Mock<ITradeRepository> repoMock) CreateController()
        {
            var repoMock = new Mock<ITradeRepository>();
            var loggerMock = new Mock<ILogger<PositionService>>();

            // Passes mocked repo AND mocked logger into real PositionService
            var service = new PositionService(repoMock.Object, loggerMock.Object);

            // Passes real PositionService into PnLController
            var controller = new PnLController(service);

            return (controller, repoMock);
        }

        [Fact]
        public async Task GetPnL_UnknownSecurity_Returns404()
        {
            // Arrange
            var (controller, repoMock) = CreateController();

            // Simulating unknown security where repository returns no trades/null
            repoMock.Setup(r => r.GetTradesAsOf("EQ100", It.IsAny<DateTime>()))
                .ReturnsAsync((List<Trade>)null!);

            // Act
            var result = await controller.GetPnL("EQ100", DateTime.Parse("2026-03-31"));

            // Assert - verifies our new NotFound guard check
            Assert.IsType<NotFoundObjectResult>(result.Result);
        }

        [Fact]
        public async Task GetPnL_KnownSecurity_ReturnsOkWithCorrectValues()
        {
            // Arrange
            var (controller, repoMock) = CreateController();
            var testDate = DateTime.Parse("2026-03-31");

            repoMock.Setup(r => r.GetTradesAsOf("EQ01", testDate))
                .ReturnsAsync(new List<Trade>
                {
                    new(1, DateTime.Parse("2026-02-01"), "EQ01", 100, 50, TradeType.Buy)
                });

            repoMock.Setup(r => r.GetLatestPrice("EQ01", testDate))
                .ReturnsAsync(60m);

            // Act
            var result = await controller.GetPnL("EQ01", testDate);

            // Assert
            var okResult = Assert.IsType<OkObjectResult>(result.Result);
            var dto = Assert.IsType<PnLDto>(okResult.Value);

            Assert.Equal("EQ01", dto.SecurityId);
            Assert.Equal(100, dto.NetQuantity);
            Assert.Equal(50, dto.AverageCost);
            Assert.Equal(1000, dto.UnrealizedPnL); // (60 - 50) * 100
        }

        [Fact]
        public async Task GetAllPnL_ReturnsOneDtoPerSecurity()
        {
            // Arrange
            var (controller, repoMock) = CreateController();
            var testDate = DateTime.Parse("2026-03-31");

            repoMock.Setup(r => r.GetAllTradesAsOf(testDate))
                .ReturnsAsync(new List<Trade>
                {
                    new(1, DateTime.Parse("2026-02-01"), "EQ01", 100, 50, TradeType.Buy),
                    new(2, DateTime.Parse("2026-02-01"), "EQ02", 50, 20, TradeType.Buy),
                });

            repoMock.Setup(r => r.GetAllLatestPrices(testDate))
                .ReturnsAsync(new List<(string SecurityId, decimal ClosePrice)>
                {
                    ("EQ01", 55m),
                    ("EQ02", 22m)
                });

            // Act
            var result = await controller.GetAllPnL(testDate);

            // Assert
            var okResult = Assert.IsType<OkObjectResult>(result.Result);
            var dtos = Assert.IsType<List<PnLDto>>(okResult.Value);
            Assert.Equal(2, dtos.Count);
        }
    }
}