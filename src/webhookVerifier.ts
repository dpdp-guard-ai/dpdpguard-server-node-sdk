import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Verifies the `X-DPDP-Signature` header set by convex/webhooks.ts's
 * `deliverToEndpoint` (HMAC-SHA256 over the raw JSON body, hex-encoded,
 * using the webhook endpoint's own secret — not the audit-hash secret).
 *
 * `rawBody` must be the exact bytes received on the wire, before any
 * `JSON.parse` — HMACs are sensitive to whitespace/key-order, so re-serializing
 * a parsed object and hashing that will not match.
 */
export function verifyWebhookSignature(
	secret: string,
	rawBody: string,
	signatureHeader: string | null | undefined,
): boolean {
	if (!signatureHeader) return false;

	const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
	const expectedBuf = Buffer.from(expected, "hex");
	const actualBuf = Buffer.from(signatureHeader, "hex");

	if (expectedBuf.length !== actualBuf.length) return false;
	return timingSafeEqual(expectedBuf, actualBuf);
}
