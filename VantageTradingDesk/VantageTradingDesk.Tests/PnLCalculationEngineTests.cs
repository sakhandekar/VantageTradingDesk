using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using VantageTradingDesk.Domain;
using VantageTradingDesk.Domain.enums;

namespace VantageTradingDesk.Tests
{
    public class PnLCalculationEngineTests
    {
        [Fact]
        public void WorkedExample_MatchesCaseStudyNumbers()
        {
            var trades = new List<Trade>
        {
            new(1, new DateTime(2026,2,1), "TEST", 100, 50, TradeType.Buy),
            new(2, new DateTime(2026,2,2), "TEST", 50, 55, TradeType.Buy),
            new(3, new DateTime(2026,2,3), "TEST", 80, 60, TradeType.Sell),
        };

            var engine = new PnLCalculationEngine();
            var result = engine.Calculate("TEST", trades, latestPrice: 58);

            Assert.Equal(70, result.NetQuantity);
            Assert.Equal(51.67m, Math.Round(result.AverageCost, 2));
            Assert.Equal(666.40m, Math.Round(result.RealizedPnL, 2));
            Assert.Equal(443.10m, Math.Round(result.UnrealizedPnL!.Value, 2));
            Assert.Equal(1109.50m, Math.Round(result.TotalPnL!.Value, 2));
        }

        [Fact]
        public void EmptyTradeList_DoesNotCrash()
        {
            var engine = new PnLCalculationEngine();
            var result = engine.Calculate("TEST", new List<Trade>(), null);
            Assert.Equal(0, result.NetQuantity);
            Assert.Equal(0, result.AverageCost);
            Assert.Null(result.UnrealizedPnL);
        }

    }
    }
