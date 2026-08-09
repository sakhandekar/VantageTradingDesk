using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace VantageTradingDesk.Domain
{
    public record DailyPnLPoint(DateTime Date, decimal ClosePrice, decimal NetQuantity,decimal AverageCost, decimal RealizedPnL,decimal UnrealizedPnL, decimal TotalPnL);

}
