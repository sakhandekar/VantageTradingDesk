using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using VantageTradingDesk.Domain;
using VantageTradingDesk.Infrastructure.Repository.TradeRepository;

namespace VantageTradingDesk.Application.Services
{
    public class SecurityService
    {
        private readonly ITradeRepository _repo;
        public SecurityService(ITradeRepository repo) => _repo = repo;
        public Task<List<SecurityInfo>> GetAll() => _repo.GetAllSecurities();
    }

}
