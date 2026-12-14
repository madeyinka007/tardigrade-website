import { expect, test } from "@playwright/test";

test("no editing, enquiry or sign-in surface is exposed (FR-028)", async ({ request }) => {
  for (const p of ["/admin", "/api/enquiries", "/studio", "/login", "/api/admin", "/dashboard"]) expect((await request.get(p)).status(), p).toBe(404);
});
