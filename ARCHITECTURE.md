# Architecture

## System flow

```text
Browser UI → HTTP API → validation/normalization → calculation engine
                                      ↓                  ↓
                             versioned provider data → audited result
```

`public/` renders but never determines financial values. `server.js` establishes the trust boundary, security headers, request limits and sanitized errors. `engine.js` validates normalized inputs, resolves deterministic formulas, checks an independent landed-cost invariant and emits an audit record. A production data adapter would reject unsupported jurisdictions or stale critical data rather than substitute defaults.

## Data model and versioning

An analysis snapshot comprises normalized inputs, currency, HS code, source metadata, rates, data version, engine version, timestamp, results and formula steps. Persist the entire snapshot append-only; edits create a new revision. Provider records should use effective date ranges, retrieval timestamps and content hashes so change detection can identify and flag affected analyses.

## Security and authorization

The demo is anonymous and read-only. Future accounts should use Argon2id password hashing, rotated opaque server sessions in `Secure`, `HttpOnly`, `SameSite` cookies, CSRF tokens on mutations, and server-side RBAC plus ownership checks on every resource. Provider secrets stay on the server. See `SECURITY.md`.

## Errors, caching and observability

Clients receive a stable public message and correlation reference; structured server logs retain technical context without secrets. Cache only source records with explicit freshness metadata, never user authorization decisions. Health endpoints should report dependencies separately and calculation endpoints must stop when a critical source is unavailable.

## Testing strategy

Unit and regression tests lock down monetary outputs and hostile inputs. The next production increment should add API integration, persistence authorization/IDOR, CSRF, accessibility (axe), browser E2E, provider contract, performance and report snapshot suites.

