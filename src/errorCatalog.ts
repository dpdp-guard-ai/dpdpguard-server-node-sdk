import { createRequire } from "node:module";

/**
 * ADR-002 D2's typed error-code enum, loaded at runtime from the installed
 * @dpdpguard/contract package rather than hand-copied here — so a contract
 * upgrade that adds a code is a version bump away, not a manual edit.
 */
export interface ErrorCatalogEntry {
	code: string;
	description: string;
}

interface ErrorCatalogFile {
	codes: ErrorCatalogEntry[];
}

// @dpdpguard/contract ships this as a plain JSON file with no package
// "exports" map, so require()-ing the subpath directly works even from this
// ESM package (createRequire gives us CJS-style require in an ESM module).
const require = createRequire(import.meta.url);

function loadCatalog(): ErrorCatalogFile {
	return require("@dpdpguard/contract/conformance/error-catalog.json") as ErrorCatalogFile;
}

export const ERROR_CATALOG: ErrorCatalogEntry[] = loadCatalog().codes;

export type ApiErrorCode =
	| "MINOR_TRACKING_BLOCKED"
	| "NOTICE_NOT_PUBLISHED"
	| "ALREADY_CONSENTED"
	| "NOT_ASSOCIATED_WITH_ORG"
	| "INVALID_STATUS_TRANSITION"
	| "SDK_VERSION_UNSUPPORTED"
	| "NOT_FOUND"
	| "UNAUTHORIZED"
	| "RATE_LIMITED"
	| "VALIDATION_ERROR"
	// Added in @dpdpguard/contract 1.2.0 for the /mcp/v1 agent surface
	// (ADR-007); not returned by any /api/v1 endpoint this SDK wraps.
	| "SCOPE_INSUFFICIENT"
	| "TOOL_NOT_AVAILABLE"
	| "ORG_DISABLED"
	| "APPROVAL_REQUIRED"
	| "APPROVAL_BACKLOG_FULL"
	| "PROPOSAL_EXPIRED"
	| "SECOND_REVIEWER_REQUIRED"
	| "PROPOSAL_ALREADY_REVIEWED"
	| "DATA_VOLUME_EXCEEDED"
	| "PLAN_LIMIT_REACHED"
	| "AGENT_WRITE_BLOCKED";

/** Thrown by {@link DpdpGuardClient} for any non-2xx `/api/v1` response. */
export class DpdpGuardApiError extends Error {
	readonly code: ApiErrorCode | string;
	readonly status: number;

	constructor(code: ApiErrorCode | string, message: string, status: number) {
		super(message);
		this.name = "DpdpGuardApiError";
		this.code = code;
		this.status = status;
	}
}
