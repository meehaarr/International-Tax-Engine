# Security and Threat Model

## Assets and trust boundaries

Protected assets include analysis inputs/results, account identity, versioned regulatory data, provider credentials and audit evidence. Attack surfaces are HTTP input, future authentication/session endpoints, record identifiers, exports, provider callbacks and operational logs. Browser values are untrusted; the server recalculates every critical result.

## Controls

- Strict numeric/range validation, body-size limits and no dynamic command or SQL execution.
- CSP, frame denial, MIME sniffing prevention and restrictive referrer policy.
- Per-address request throttling (replace the in-memory demo limiter with a shared atomic store in clustered production).
- Generic client errors with correlation IDs; structured logs exclude bodies, credentials and tokens.
- Secrets supplied through environment/secret management and never shipped to frontend assets.
- Unsupported or unavailable authoritative data must fail closed, without stale or guessed rates.

## Production authentication and authorization

Use Argon2id, MFA-ready identities, session rotation, idle/absolute expiry, CSRF protection, login throttling and secure cookies. Enforce role **and resource ownership** at the API/data layer for every operation; never accept a client user ID or role as authority. Audit authentication, authorization denial, data publication and administrator actions.

## Privacy and response

Collect the minimum profile and business data, encrypt transport and storage, define retention/deletion workflows, and redact telemetry. Alert on unusual authentication, rate-limit and data-admin activity. Incident playbooks must support credential rotation, session invalidation, evidence preservation, affected-user notification and rollback of reference-data versions.

Report vulnerabilities privately through repository security advisories. Do not include live secrets or personal records in reports.

