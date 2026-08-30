# International Trade Tax & Landed Cost Intelligence Platform

> A FinTech/RegTech platform for analysing the real financial, tax, customs and regulatory cost of international trade.

Meridian is a portfolio-grade trade-intelligence platform that provides transparent, source-backed estimates of duties, landed costs and commercial viability. The included demonstration uses **clearly labelled synthetic data** and is not professional tax advice or a regulated financial service.

## Key Features

- Backend-authoritative customs-duty, VAT/GST, landed-cost and profitability engine
- Immutable-shaped results with a formula-level audit trail, engine/data versions and timestamps
- Calculation invariants, professional currency rounding, break-even price and risk/confidence states
- Data provenance and fail-safe unavailable states
- Responsive, accessible financial workspace with synthetic demonstration scenario
- Secure headers, bounded request bodies, rate limiting and non-leaking error references

The architecture is ready for multi-country analysis, HS-code intelligence, Incoterm and FX modelling, scenario comparison, sensitivity analysis, rules of origin, regulatory checks and professional reporting. Those capabilities require verified jurisdictional data before being represented as authoritative.

## Run locally

### Windows PowerShell — one command

Install Node.js 20 or newer, open this folder in PowerShell, and run:

```powershell
powershell -ExecutionPolicy Bypass -File .\Start-Meridian.ps1
```

The Windows launcher checks the installation, starts Meridian, performs a health check, and opens the application in your browser. See the complete [Windows guide](WINDOWS.md) for the manual command, alternative ports, and troubleshooting. You can also double-click `Start-Meridian.cmd`.

### macOS and Linux

```bash
npm install
npm start
```

Then open **http://localhost:3000**. The analysis form is immediately usable: enter shipment costs, quantity, selling price, and rates, then select **Calculate trade**. Use **Load demonstration** to restore the bundled sample.

For development with automatic server restarts:

```bash
npm run dev
```

No third-party runtime dependencies are required beyond Node.js 20+. `npm install` validates the lockfile and creates local package metadata. Environment variables can be supplied by the shell or deployment platform; `.env.example` documents supported configuration and must never contain real secrets.

## Important usage boundary

This release is ready to run as a transparent **estimation workspace**. Duty and VAT/GST rates are entered by the user because no live official tariff provider is configured. Results are explicitly marked as estimated and should not be treated as tax advice. The backend—not the browser—calculates and validates every displayed financial result.

## What This Project Demonstrates

| Discipline | Evidence |
|---|---|
| Software Engineering | Layered API/engine/UI design, deterministic tests, CI and structured errors |
| FinTech | Financial rounding, customs valuation, tax, profitability, cash requirement and break-even modelling |
| RegTech | Explicit uncertainty, source provenance, versioned reference data and audit trails |
| Data Engineering | Provider-ready normalization, versioning, freshness and safe failure boundaries |
| Security | Server-authoritative values, validation, secure headers, rate limits and threat modelling |
| Product Design | Financial hierarchy, trust states, accessibility and responsive decision support |

See [ARCHITECTURE.md](ARCHITECTURE.md), [SECURITY.md](SECURITY.md), and the [decision records](ADR/).

## Demonstration data

The bundled electronics scenario is synthetic and fixed for reproducible portfolio review. It must not be interpreted as a current government tariff or used to commit capital. Production jurisdictions should only be enabled after an official source is ingested, validated, dated and versioned.
