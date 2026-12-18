import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../src/app";
import { db, resetDb } from "../src/db"; // 1st error resetDb() is called before each test to ensure a clean state

beforeEach(() => resetDb());

const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  app.request(path, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });

describe("API", () => {
  it("lists products", async () => {
    const res = await app.request("/products");
    expect(res.status).toBe(200);
    const json = (await res.json()) as { data: unknown[] };
    expect(json.data.length).toBe(4);
  });

  it("refuses to place an order without a user", async () => {
    const res = await post("/orders", { lines: [{ productId: 1, quantity: 1 }] });
    expect(res.status).toBe(401);
  });

  it("places an order at the standard price for a first-time customer", async () => {
    const res = await post(
      "/orders",
      { lines: [{ productId: 1, quantity: 1 }] },
      { "x-user-id": "u_alice" },
    );
    expect(res.status).toBe(201);
    const json = (await res.json()) as { data: { total: string; status: string } };
    expect(json.data.status).toBe("pending");
    expect(json.data.total).toBe("153.99");
  });

  it("rejects an unknown product", async () => {
    const res = await post(
      "/orders",
      { lines: [{ productId: 999, quantity: 1 }] },
      { "x-user-id": "u_alice" },
    );
    expect(res.status).toBe(400);
  });
  it("prevents a customer from viewing another customer's order", async () => {
  // Alice creates an order
  const createRes = await post(
    "/orders",
    { lines: [{ productId: 1, quantity: 1 }] },
    { "x-user-id": "u_alice" },
  );

  const created = (await createRes.json()) as {
    data: { id: number };
  };

  // Bob tries to view Alice's order
  const viewRes = await app.request(`/orders/${created.data.id}`, {
    headers: { "x-user-id": "u_bob" },
  });

  expect(viewRes.status).toBe(404);
});
it("awards referral credit only once", async () => {
  // Bob creates his first order
  const firstOrder = await post(
    "/orders",
    { lines: [{ productId: 1, quantity: 1 }] },
    { "x-user-id": "u_bob" },
  );

  const first = (await firstOrder.json()) as {
    data: { id: number };
  };

  const payment = {
    orderId: first.data.id,
    paymentId: "payment-1",
    status: "paid",
  };

  // First payment notification
  await post("/webhooks/payment", payment, {
    "x-webhook-secret": "test-secret",
  });

  // Duplicate notification
  await post("/webhooks/payment", payment, {
    "x-webhook-secret": "test-secret",
  });

  // Check Alice's reward
expect(db.users.find((u) => u.id === "u_alice")?.credit).toBe("5.00"); /** 1st error Alice should receive a referral reward for Bob's first order */
  // Bob creates a second order
  const secondOrder = await post(
    "/orders",
    { lines: [{ productId: 1, quantity: 1 }] },
    { "x-user-id": "u_bob" },
  );

  const second = (await secondOrder.json()) as {
    data: { id: number };
  };

  await post(
    "/webhooks/payment",
    {
      orderId: second.data.id,
      paymentId: "payment-2",
      status: "paid",
    },
    { "x-webhook-secret": "test-secret" },
  );

  // We will verify Alice's credit in the next step.
  expect(db.users.find((u) => u.id === "u_alice")?.credit).toBe("5.00");/** 2nd error Alice should not receive additional credit for Bob's second order */
});
it("rejects zero, negative, and decimal quantities", async () => {
  for (const quantity of [0, -2, 1.5]) {
    const res = await post(
      "/orders",
      { lines: [{ productId: 1, quantity }] },
      { "x-user-id": "u_alice" },
    );
expect(res.status, `Failed for quantity: ${quantity}`).toBe(400);
  }
});
});
