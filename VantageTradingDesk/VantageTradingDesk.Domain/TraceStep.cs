using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace VantageTradingDesk.Domain
{
    public record TraceStep(Trade Trade, decimal NetQuantity, decimal AverageCost, decimal RealizedPnL);

}
