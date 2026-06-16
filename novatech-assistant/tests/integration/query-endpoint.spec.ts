import { describe, expect, it } from "vitest";
import { queryHandler } from "../../src/functions/query/handler";

describe("queryHandler", () => {
  it("returns 405 when method is not POST", async () => {
    const response = await queryHandler({
      method: "GET"
    });

    expect(response.status).toBe(405);
    expect(response.body.code).toBe("METHOD_NOT_ALLOWED");
  });

  it("returns 400 when payload is invalid", async () => {
    const response = await queryHandler({
      method: "POST",
      body: {}
    });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe("INVALID_REQUEST");
  });

  it("returns 202 when payload is valid", async () => {
    const response = await queryHandler({
      method: "POST",
      body: { question: "Qual o SLA do cliente Gold?" }
    });

    expect(response.status).toBe(202);
    expect(response.body.code).toBe("QUERY_ACCEPTED");
  });
});
