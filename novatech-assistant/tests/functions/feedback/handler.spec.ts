import { describe, expect, it, vi } from "vitest";
import {
  __resetFeedbackStore,
  feedbackHandler,
  getFeedbackStoreSnapshot
} from "../../../src/functions/feedback/handler";
import { logger } from "../../../src/shared/logger";

describe("feedbackHandler", () => {
  it("returns 405 for non-POST methods", async () => {
    const response = await feedbackHandler({
      method: "GET"
    });

    expect(response.status).toBe(405);
    expect(response.body.code).toBe("METHOD_NOT_ALLOWED");
  });

  it("returns 400 for invalid payload", async () => {
    const response = await feedbackHandler({
      method: "POST",
      body: {
        queryId: "",
        rating: 6,
        comment: ""
      }
    });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe("INVALID_REQUEST");
  });

  it("returns 400 when payload has extra fields", async () => {
    const response = await feedbackHandler({
      method: "POST",
      body: {
        queryId: "q-123",
        rating: 5,
        comment: "Muito bom",
        attendantEmail: "agent@novatech.com"
      }
    });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe("INVALID_REQUEST");
  });

  it("returns 201 and stores valid feedback", async () => {
    __resetFeedbackStore();

    const response = await feedbackHandler({
      method: "POST",
      body: {
        queryId: "q-456",
        rating: 4,
        comment: "Resposta util"
      }
    });

    const store = getFeedbackStoreSnapshot();

    expect(response.status).toBe(201);
    expect(response.body.code).toBe("FEEDBACK_RECORDED");
    expect(store).toHaveLength(1);
    expect(store[0]?.queryId).toBe("q-456");
  });

  it("does not log personal data fields", async () => {
    const infoSpy = vi.spyOn(logger, "info");

    await feedbackHandler({
      method: "POST",
      body: {
        queryId: "q-789",
        rating: 5,
        comment: "Aprovado"
      }
    });

    expect(infoSpy).toHaveBeenCalledTimes(1);
    const firstCall = infoSpy.mock.calls[0];
    expect(firstCall?.[1]).toMatchObject({
      queryId: "q-789",
      rating: 5
    });
    expect(JSON.stringify(firstCall?.[1] ?? {})).not.toContain("attendantEmail");
    expect(JSON.stringify(firstCall?.[1] ?? {})).not.toContain("email");

    infoSpy.mockRestore();
  });
});
