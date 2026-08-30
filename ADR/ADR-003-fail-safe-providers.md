# ADR-003: External providers and unsupported data

**Status:** Accepted

Regulatory and FX providers sit behind server adapters. Each normalized record carries authority, URL, effective dates, retrieval time and version. Missing, expired or unsupported critical data returns unavailable; the engine does not silently substitute a hardcoded rate. Version comparison enables change alerts and impact analysis.

