# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.2.0] - 2026-11-05

### Changed

- `@dpdpguard/contract` dependency bumped from `^1.5.0` to `^1.9.0`
  (OpenAPI `2.8.0` -> `2.23.1`). Every intervening release (`1.6.0`, `1.9.0`;
  `1.7.0`/`1.8.0` were never published) is additive; the error catalog and
  audit-hash vectors are unchanged, so this is a minor bump.
- `src/generated/api-types.ts` regenerated (gitignored; built by `npm run build`).
- Still no client methods for the new endpoints (consent-status, withdrawals,
  suppression-list, DSR processor confirmation, consent-portability manifest,
  observatory, offline SMS withdraw); see the `TODO(contract-sync)` note in
  `src/client.ts`.

### Verification

- `npm test` (15/15) and `npm run build` pass.

## [2.1.0] - 2026-08-12

### Changed

- `@dpdpguard/contract` dependency bumped from `^1.0.1` to `^1.5.0`
  (ADR-002 D3/D4: all intervening releases — `1.1.0` through `1.5.0` — are
  additive/docs-only per that contract's own CHANGELOG, so this is a minor
  bump here, not major).
- `src/generated/api-types.ts` regenerated via `npm run codegen` against
  the installed `openapi/v1.yaml` (contract `2.1.1` -> `2.8.0`).
- `src/errorCatalog.ts` / `ERROR_CATALOG`: picked up the eleven `/mcp/v1`
  agent-surface error codes added in contract `1.2.0` (`SCOPE_INSUFFICIENT`,
  `TOOL_NOT_AVAILABLE`, `ORG_DISABLED`, `APPROVAL_REQUIRED`,
  `APPROVAL_BACKLOG_FULL`, `PROPOSAL_EXPIRED`, `SECOND_REVIEWER_REQUIRED`,
  `PROPOSAL_ALREADY_REVIEWED`, `DATA_VOLUME_EXCEEDED`, `PLAN_LIMIT_REACHED`,
  `AGENT_WRITE_BLOCKED`). None of these are returned by any `/api/v1`
  endpoint `DpdpGuardClient` calls; the catalog loads the file wholesale so
  the codes and the `ApiErrorCode` union were extended to match, and
  `src/errorCatalog.test.ts`'s snapshot assertion was updated (10 -> 21
  codes) — the only test breakage from the regenerated/reloaded contract
  data.
- `src/auditHash.test.ts` continues to pass unchanged against
  `@dpdpguard/contract/conformance/audit-hash-vectors.json` — the
  canonicalization and hash algorithm (`v1`) are untouched through `1.5.0`
  (contract `1.4.0`/`1.5.0` notes: the `v2` key-versioning scheme is
  implemented upstream but not active, and the CCA `dpdpcca/2`
  canonicalization added in `1.4.0` is a separate, not-yet-consumed
  artifact — see Known gaps below).

### Known gaps (contract-sync backlog)

This is a hand-maintained, method-for-method SDK (unlike the generated JS
SDK), so a contract dependency bump does not itself add client methods for
new endpoints. The following endpoints were added to `openapi/v1.yaml`
between contract `1.0.1` (openapi `2.1.1`) and `1.5.0` (openapi `2.8.0`)
and do **not** yet have a corresponding `DpdpGuardClient` method. Tracked
here rather than silently dropped; each is a candidate for its own
follow-up PR:

- `POST /api/v1/consent/verify` (contract `1.4.0`) — the Consent Gate
  decision endpoint (`{consentId}` -> `allow`/`deny`).
- `GET /api/v1/consent/gate/decisions` (contract `1.5.0`) — the Consent
  Gate's decision-log read.
- `GET /api/v1/consent/gate/alerts` (contract `1.5.0`) — the Consent
  Gate's bypass-alert read.
- `POST /api/v1/offline-consent/links` (contract `1.3.0`) — mint an
  offline/QR consent link server-side.
- `POST /api/v1/offline/captures` (contract `1.4.0`) — batch sync of
  device-signed offline capture sessions.
- `POST /api/v1/offline/pos` (contract `1.4.0`) — raise an async offline
  consent request from a POS/till integration.
- `POST /api/v1/offline/ivr` (contract `1.4.0`) — submit a completed IVR
  consent artifact.
- `GET /api/v1/retention/due` (contract `1.1.0`) — partner read: data
  principals past their retention window.
- `GET /api/v1/breaches` (contract `1.1.0`) — partner read: the
  organization's breach register.
- `GET /api/v1/cross-border/transfers` (contract `1.1.0`) — partner read:
  RoPA entries flagged cross-border.

  <!-- TODO(contract-sync): implement DpdpGuardClient methods for the ten
       endpoints above (contract 1.1.0-1.5.0), or split across follow-up
       PRs by feature area (Consent Gate, offline capture, partner reads). -->

  Additionally, four endpoints already present in `openapi/v1.yaml` at
  `1.0.1` remain unimplemented (pre-existing gap, not introduced by this
  sync, but noted for the same backlog): `GET /api/v1/widget/config`,
  `POST /api/v1/cm/signal`, `POST /api/v1/consents/anonymous`, and
  `POST /api/v1/age/verify-parent`. `/cm/v1/consent` and
  `/cm/v1/consent/{consentId}` and the `/api/v1/staff/*` fiduciary-console
  routes are out of scope for this principal-facing server SDK.

## [2.0.0] - 2026-07-29

### Changed

- Major version bump forced by the upstream `@dpdpguard/contract` 1.0.0
  breaking change (tightened request-body validation on several fields,
  optional `Idempotency-Key` on grievance filing). No functional changes to
  this SDK's own code — `@dpdpguard/contract` dependency bumped to `^1.0.1`
  to pick up the corresponding OpenAPI spec update.

## [1.0.0] - 2026-07-12

> Backfilled documentation for an already-shipped version. This repo did not
> maintain a CHANGELOG.md prior to the 2.0.0 release; this entry is a
> best-effort reconstruction from the commit history, not a contemporaneous
> record.

### Added

- Initial reference implementation of the DPDP Guard Server SDK
  (Node/TypeScript) as a typed API client over `@dpdpguard/contract`.
- `DpdpGuardClient` typed HTTP client, including brokered principal
  access-token minting (`brokerToken`), DSR request creation/listing, and
  public organization/notice reads.
- `hasConsent` consent-gate helper.
- `verifyWebhookSignature` webhook signature verifier for the
  `X-DPDP-Signature` header.
- `src/generated/api-types.ts`, regenerated from the installed contract's
  `openapi/v1.yaml` via `openapi-typescript` on `npm install`/`npm run
  codegen` — gitignored build output, never hand-edited.
- `src/errorCatalog.ts`, loading `@dpdpguard/contract/conformance/error-catalog.json`
  at runtime rather than hand-copying error codes.
- `src/auditHash.ts` with a required CI conformance gate
  (`src/auditHash.test.ts`) against
  `@dpdpguard/contract/conformance/audit-hash-vectors.json`.
