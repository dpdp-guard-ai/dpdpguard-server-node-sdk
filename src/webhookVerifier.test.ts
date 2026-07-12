import { createHmac } from "node:crypto";
import { describe, expect, test } from "vitest";
import { verifyWebhookSignature } from "./webhookVerifier.js";

describe("verifyWebhookSignature", () => {
	const secret = "whsec_test123";
	const body = JSON.stringify({
		eventType: "consent.given",
		organizationId: "org_abc",
		payload: {},
		timestamp: 1700000000000,
	});

	test("accepts a signature computed the same way convex/webhooks.ts signs it", () => {
		const signature = createHmac("sha256", secret).update(body).digest("hex");
		expect(verifyWebhookSignature(secret, body, signature)).toBe(true);
	});

	test("rejects a signature computed with the wrong secret", () => {
		const signature = createHmac("sha256", "wrong-secret").update(body).digest("hex");
		expect(verifyWebhookSignature(secret, body, signature)).toBe(false);
	});

	test("rejects a signature for a tampered body", () => {
		const signature = createHmac("sha256", secret).update(body).digest("hex");
		const tampered = body.replace("consent.given", "consent.withdrawn");
		expect(verifyWebhookSignature(secret, tampered, signature)).toBe(false);
	});

	test("rejects a missing signature header", () => {
		expect(verifyWebhookSignature(secret, body, undefined)).toBe(false);
		expect(verifyWebhookSignature(secret, body, null)).toBe(false);
	});

	test("rejects a malformed (non-hex, wrong-length) signature without throwing", () => {
		expect(verifyWebhookSignature(secret, body, "not-a-real-signature")).toBe(false);
	});
});
