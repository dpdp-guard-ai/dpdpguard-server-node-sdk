import { describe, expect, test, vi } from "vitest";
import { DpdpGuardClient } from "./client.js";
import { DpdpGuardApiError } from "./errorCatalog.js";

function jsonResponse(status: number, body: unknown): Response {
	return new Response(JSON.stringify(body), {
		status,
		headers: { "Content-Type": "application/json" },
	});
}

describe("DpdpGuardClient", () => {
	test("getOrganization calls the public endpoint with no Authorization header", async () => {
		const fetchImpl = vi
			.fn()
			.mockResolvedValue(
				jsonResponse(200, { orgId: "org_1", name: "Acme", slug: "acme" }),
			);
		const client = new DpdpGuardClient({
			baseUrl: "https://example.convex.site",
			fetchImpl,
		});

		const org = await client.getOrganization("acme");

		expect(org).toEqual({ orgId: "org_1", name: "Acme", slug: "acme" });
		const [url, init] = fetchImpl.mock.calls[0];
		expect(url).toBe("https://example.convex.site/api/v1/org/acme");
		expect(init.headers.Authorization).toBeUndefined();
	});

	test("brokerToken authenticates with the API key and stores the returned access token", async () => {
		const fetchImpl = vi.fn().mockResolvedValue(
			jsonResponse(201, {
				accessToken: "brokered-token-abc",
				expiresAt: 1234567890,
				tokenType: "Bearer",
			}),
		);
		const client = new DpdpGuardClient({
			baseUrl: "https://example.convex.site",
			apiKey: "svc_key_123",
			fetchImpl,
		});

		const result = await client.brokerToken("fiduciary-user-1");

		expect(result.accessToken).toBe("brokered-token-abc");
		const [, brokerInit] = fetchImpl.mock.calls[0];
		expect(brokerInit.headers.Authorization).toBe("Bearer svc_key_123");

		// The stored token is now used for subsequent authenticated calls.
		fetchImpl.mockResolvedValue(jsonResponse(200, { requests: [] }));
		await client.listDsrRequests();
		const [, dsrInit] = fetchImpl.mock.calls[1];
		expect(dsrInit.headers.Authorization).toBe("Bearer brokered-token-abc");
	});

	test("an authenticated call without a prior brokerToken() or constructor token throws", async () => {
		const client = new DpdpGuardClient({
			baseUrl: "https://example.convex.site",
			fetchImpl: vi.fn(),
		});

		await expect(client.listDsrRequests()).rejects.toThrow(/access token/i);
	});

	test("a non-2xx response is thrown as a typed DpdpGuardApiError", async () => {
		const fetchImpl = vi
			.fn()
			.mockImplementation(() =>
				Promise.resolve(
					jsonResponse(404, { code: "NOT_FOUND", error: "No such organization" }),
				),
			);
		const client = new DpdpGuardClient({
			baseUrl: "https://example.convex.site",
			fetchImpl,
		});

		await expect(client.getOrganization("missing")).rejects.toMatchObject({
			code: "NOT_FOUND",
			status: 404,
		});
		await expect(client.getOrganization("missing")).rejects.toBeInstanceOf(
			DpdpGuardApiError,
		);
	});

	test("createDsrRequest forwards an Idempotency-Key header when provided", async () => {
		const fetchImpl = vi.fn().mockResolvedValue(
			jsonResponse(201, {
				_id: "dsr_1",
				organizationId: "org_1",
				type: "erasure",
			}),
		);
		const client = new DpdpGuardClient({
			baseUrl: "https://example.convex.site",
			accessToken: "token-abc",
			fetchImpl,
		});

		await client.createDsrRequest(
			{ organizationId: "org_1", type: "erasure" },
			"idem-key-1",
		);

		const [, init] = fetchImpl.mock.calls[0];
		expect(init.headers["Idempotency-Key"]).toBe("idem-key-1");
	});
});
