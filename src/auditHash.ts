import { createHmac } from "node:crypto";

/**
 * Server-side reimplementation of convex/lib/auditHash.ts's canonicalization
 * (conformance/audit-hash-spec.md), so a server SDK holding the same
 * DPDP_AUDIT_HASH_HMAC_SECRET can independently verify a consentAuditTrail
 * row's auditHash rather than trusting it blindly. Verified against
 * @dpdpguard/contract's golden vectors in auditHash.test.ts (ADR-002 D5).
 */
export interface AuditHashInput {
	organizationId: string;
	noticeId: string;
	noticeVersion: number;
	purpose: string;
	dataTypes: string[];
	givenAt: number;
	source: "brokered" | "direct" | "anonymous" | "linked" | null;
}

export function canonicalizeAuditEvent(input: AuditHashInput): string {
	const sortedDataTypes = [...input.dataTypes].sort().join(",");
	const source = input.source ?? "null";
	return [
		input.organizationId,
		input.noticeId,
		String(input.noticeVersion),
		input.purpose,
		sortedDataTypes,
		String(input.givenAt),
		source,
	].join("|");
}

export function computeAuditHash(input: AuditHashInput, secret: string): string {
	const canonical = canonicalizeAuditEvent(input);
	return createHmac("sha256", secret).update(canonical).digest("hex");
}
