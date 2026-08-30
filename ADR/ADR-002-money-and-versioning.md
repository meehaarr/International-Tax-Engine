# ADR-002: Monetary precision and versioned snapshots

**Status:** Accepted

This dependency-free demonstration rounds every monetary operation to two decimal places and asserts a second landed-cost composition. Production multi-currency work should use a decimal/fixed-minor-unit library with currency-specific precision. Saved analyses store inputs, formulas, rates, sources, data version, engine version and time so historical results remain reproducible.

