using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace VantageTradingDesk.Domain
{
    //public record PositionResult(decimal NetQuantity, decimal AverageCost, decimal RealizedPnL,decimal? UnrealizedPnL, decimal? TotalPnL,List<TraceStep> Trace, List<string> Flags);

    public record PositionResult(string SecurityId, decimal NetQuantity, decimal AverageCost, decimal RealizedPnL,decimal? UnrealizedPnL, decimal? TotalPnL,List<TraceStep> Trace, List<string> Flags);
}
