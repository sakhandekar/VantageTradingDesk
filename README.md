# Vantage Trading Desk - Trade, Position & PnL Management System

A 3-tier financial management platform built for Vantage Capital Markets to execute trade logging, position tracking, Weighted Average Cost (WAC) calculations, and real-time Mark-to-Market PnL valuations across Equities, ETFs, and Bonds.

---

## Technical Stack & Architecture

* **Database Layer:** SQL Server (T-SQL) with stored procedures, indexes, and automated view computations.
* **Middle Layer / Business Logic:** C# .NET 8 Web API with Dependency Injection, xUnit testing, and full calculation engine implementation.
* **Frontend Layer:** React.js single-page application (SPA) with Axios HTTP client and dynamic data tables.
* **Architecture Pattern:** 3-Tier Architecture (Database -> Web API -> User Interface).

---

## 1. Database Setup (SQL Server)

### Prerequisites
* SQL Server 2019+ (Express or Enterprise)

### Step-by-Step Installation
1. Open SSMS and establish connection to your SQL Server instance.
2. Execute the setup script to initialize the database schema, foreign key relationships, seed data, and stored procedures.
3. Verify table initialization and seed data loading:
   ```sql
   SELECT COUNT(*) FROM Trades;         -- Expect: 304 records
   SELECT COUNT(*) FROM Securities;     -- Expect: 11 instruments
   SELECT COUNT(*) FROM Traders;        -- Expect: 5 traders
   SELECT COUNT(*) FROM EOD_Prices;     -- Expect: 462 closing price rows
   ```
4. Test the primary calculation stored procedure:
   ```sql
   EXEC usp_GetTradesAsOf @SecurityID = 'EQ01', @AsOfDate = '2026-03-31';
   ```

---

## 2. API Setup & Configuration (.NET 8 Web API)

### Prerequisites
* .NET 8.0 SDK installed
* Visual Studio 2022 / VS Code

### Installation & Execution
1. Navigate to the API solution directory:
   ```bash
   cd VantageTradingDesk.Api
   ```
2. Configure your local connection string in `appsettings.Development.json`:
   ```json
   {
     "ConnectionStrings": {
       "VantageDbString": "Server=YOUR_SERVER_NAME;Database=VantageTradingDb;User Id=YOUR_USER;Password=YOUR_PASSWORD;TrustServerCertificate=true;"
     },
     "Logging": {
       "LogLevel": {
         "Default": "Information",
         "Microsoft.AspNetCore": "Warning"
       }
     }
   }
   ```
   > *Security Note: Do not commit actual database credentials to version control.*

3. Restore NuGet dependencies and run the API application:
   ```bash
   dotnet restore
   dotnet run
   ```
4. Access interactive Swagger API documentation in your browser at `http://localhost:5162/swagger`.

5. Run unit test suites to confirm logic compliance:
   ```bash
   cd ../VantageTradingDesk.Tests
   dotnet test
   ```
   *Verifies golden-value outputs including Weighted Average Cost (₹51.67) and Realized PnL (₹666.40).*

### Comprehensive API Endpoint Reference

| HTTP Method | Route Endpoint | Description & Filter Parameters |
| :--- | :--- | :--- |
| `GET` | `/api/v1/securities` | Retrieves reference data for all 11 instruments across Equity, ETF, and Bond classes. |
| `GET` | `/api/v1/trades` | Retrieves trade blotter. Supports filters: `securityId`, `traderId`, `assetClass`, `buySell`, `from`, `to`. |
| `GET` | `/api/v1/positions/{securityId}` | Returns net quantity held and average cost for a security as of specified date. |
| `GET` | `/api/v1/pnl/{securityId}` | Calculates Realized, Unrealized, and Total PnL for a single instrument. |
| `GET` | `/api/v1/pnl` | Returns desk-wide PnL aggregate table across all securities as of valuation date. |
| `GET` | `/api/v1/pnl/{securityId}/trace` | Provides line-by-line audit trace for every trade execution impacting PnL. |
| `GET` | `/api/v1/pnl/{securityId}/daily` | Generates historical daily PnL time-series array for plotting charts. |
| `POST` | `/api/v1/pnl/{securityId}/simulate` | Evaluates hypothetical trade executions without persisting to DB. |

---

## 3. Frontend Setup & Run (React)

### Prerequisites
* Node.js (v18.0.0 or higher)
* npm package manager

### Installation & Run
1. Navigate to the frontend application directory:
   ```bash
   cd vantage-frontend
   ```
2. Install npm package dependencies:
   ```bash
   npm install
   ```
3. Confirm API client base URL configuration in `src/api/client.js` matches running .NET API port:
   ```javascript
   import axios from 'axios';

   const apiClient = axios.create({
     baseURL: 'http://localhost:5162/api/v1',
     headers: { 'Content-Type': 'application/json' }
   });

   export default apiClient;
   ```
4. Start development web server:
   ```bash
   npm run dev
   ```
5. Open browser at local development URL: `http://localhost:5173`.

> *Important: The .NET Web API and React Frontend applications must run concurrently in separate terminal windows.*

---

## 4. Core Accounting Rules & Formulas

The platform enforces front-office accounting rules defined in the case brief:

* **Net Position:** $\sum \text{Buy Quantity} - \sum \text{Sell Quantity}$
* **Weighted Average Cost (WAC):** Recalculated on **Buy** trades only:
  $$\text{New WAC} = \frac{(\text{Current Position} \times \text{Current WAC}) + (\text{Buy Qty} \times \text{Buy Price})}{\text{Current Position} + \text{Buy Qty}}$$
* **Realized PnL:** Booked on **Sell** trades:
  $$\text{Realized PnL} = (\text{Sell Price} - \text{WAC at time of sale}) \times \text{Sell Quantity}$$
* **Unrealized PnL (Mark-to-Market):** Paper profit/loss on remaining open inventory:
  $$\text{Unrealized PnL} = (\text{Latest EOD Price} - \text{WAC}) \times \text{Net Position}$$
* **Total PnL:** $\text{Realized PnL} + \text{Unrealized PnL}$

---

## 5. Key System Assumptions & Guardrails

* **WAC Accounting Standard:** Position valuation strictly adheres to Weighted Average Cost logic. FIFO/LIFO tracking is excluded.
* **Missing Price Handling:** If no closing price exists for the valuation date, Unrealized PnL returns `null` with a warning flag instead of defaulting to 0.
* **Trade Sequence Ordering:** Same-day trade executions are ordered by `TradeID` ascending.
* **Numeric Precision:** Math operations execute with 8-decimal floating precision internally; rounding to 2 decimal places occurs exclusively at the API output boundary.

---

## 6. Deliverable Validation (Part D)

Manual reconciliation was completed for 3 representative instruments (1 Equity, 1 ETF, 1 Bond) as of March 31, 2026. 