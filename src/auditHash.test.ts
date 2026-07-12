import { createRequire } from "node:module";
import { describe, expect, test } from "vitest";
import { canonicalizeAuditEvent, computeAuditHash } from "./auditHash.js";

/**
 * ADR-002 D5: this SDK's CI must run @dpdpguard/contract's golden vectors as
 * a required gate — this is that gate. Any failure here means this SDK's
 * audit-hash implementation has drifted from convex/lib/auditHash.ts.
 */
const require = createRequire(import.meta.url);
const vectors = require("@dpdpguard/contract/conformance/audit-hash-vectors.json") as {
	testSecret: string;
	vectors: Array<{
		name: string;
		input: {
			organizationId: string;
			noticeId: string;
			noticeVersion: number;
			purpose: string;
			dataTypes: string[];
			givenAt: number;
			source: "brokered" | "direct" | "anonymous" | "linked" | null;
		};
		expectedCanonical: string;
		expectedHash: string;
	}>;
};

describe("audit-hash golden vectors (@dpdpguard/contract)", () => {
	for (const vector of vectors.vectors) {
		test(vector.name, () => {
			expect(canonicalizeAuditEvent(vector.input)).toBe(vector.expectedCanonical);
			expect(computeAuditHash(vector.input, vectors.testSecret)).toBe(
				vector.expectedHash,
			);
		});
	}
});
