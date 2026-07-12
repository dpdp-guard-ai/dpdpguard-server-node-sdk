export { DpdpGuardClient } from "./client.js";
export type { DpdpGuardClientOptions } from "./client.js";
export { DpdpGuardApiError, ERROR_CATALOG } from "./errorCatalog.js";
export type { ApiErrorCode, ErrorCatalogEntry } from "./errorCatalog.js";
export { canonicalizeAuditEvent, computeAuditHash } from "./auditHash.js";
export type { AuditHashInput } from "./auditHash.js";
export { verifyWebhookSignature } from "./webhookVerifier.js";
export { hasConsent } from "./consentGate.js";
export type { ConsentRecord } from "./consentGate.js";
export type { components, operations, paths } from "./generated/api-types.js";

export const VERSION = "0.1.0";
