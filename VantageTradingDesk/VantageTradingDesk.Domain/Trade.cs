using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using VantageTradingDesk.Domain.enums;

namespace VantageTradingDesk.Domain
{
   public record Trade(int TradeId, DateTime TradeDate, string SecurityId,
                     decimal Quantity, decimal Price, TradeType Type);
    
}
