# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
