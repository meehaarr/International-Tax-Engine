# ADR-001: Separate the calculation engine from the UI

**Status:** Accepted

The browser is an untrusted presentation tier. All financial values are validated and calculated by a deterministic server module. This prevents client totals, roles or ownership claims becoming authoritative and makes calculations reusable and testable.

