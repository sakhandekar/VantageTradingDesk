using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using VantageTradingDesk.Domain.enums;

namespace VantageTradingDesk.Domain
{
    //public class PnLCalculationEngine
    //{
    //    public PositionResult Calculate(IEnumerable<Trade> tradesAsOf, decimal? latestPrice)
    //    {
    //        var state = new PositionState();
    //        var trace = new List<TraceStep>();

    //        foreach (var t in tradesAsOf.OrderBy(t => t.TradeDate).ThenBy(t => t.TradeId))
    //        {
    //            if (t.Type == TradeType.Buy) state.ApplyBuy(t.Quantity, t.Price);
    //            else state.ApplySell(t.Quantity, t.Price);

    //            trace.Add(new TraceStep(t, state.NetQuantity, state.AverageCost, state.RealizedPnL));
    //        }

    //        decimal? unrealized = latestPrice.HasValue
    //            ? (latestPrice.Value - state.AverageCost) * state.NetQuantity
    //            : null;

    //        decimal? total = unrealized.HasValue ? state.RealizedPnL + unrealized.Value : null;

    //        return new PositionResult(state.NetQuantity, state.AverageCost, state.RealizedPnL, unrealized, total, trace, state.Flags);
    //    }

    //}
    public class PnLCalculationEngine
    {
        public PositionResult Calculate(string securityId, IEnumerable<Trade> tradesAsOf, decimal? latestPrice)
        {
            var state = new PositionState();
            var trace = new List<TraceStep>();

            foreach (var t in tradesAsOf.OrderBy(t => t.TradeDate).ThenBy(t => t.TradeId))
            {
                if (t.Type == TradeType.Buy) state.ApplyBuy(t.Quantity, t.Price);
                else state.ApplySell(t.Quantity, t.Price);

                trace.Add(new TraceStep(t, state.NetQuantity, state.AverageCost, state.RealizedPnL));
            }

            decimal? unrealized = latestPrice.HasValue
                ? (latestPrice.Value - state.AverageCost) * state.NetQuantity
                : null;

            decimal? total = unrealized.HasValue ? state.RealizedPnL + unrealized.Value : null;

            return new PositionResult(securityId, state.NetQuantity, state.AverageCost, state.RealizedPnL,
                                       unrealized, total, trace, state.Flags);
        }
    }

}
