import { validateQueryPayload } from "./validator";

export interface QueryHttpRequest {
  method: string;
  body?: unknown;
}

export interface QueryHttpResponse {
  status: number;
  body: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export async function queryHandler(
  request: QueryHttpRequest
): Promise<QueryHttpResponse> {
  if (request.method.toUpperCase() !== "POST") {
    return {
      status: 405,
      body: {
        code: "METHOD_NOT_ALLOWED",
        message: "Only POST is allowed on /api/query"
      }
    };
  }

  const validation = validateQueryPayload(request.body);

  if (!validation.ok) {
    return {
      status: 400,
      body: {
        code: "INVALID_REQUEST",
        message: "Invalid request payload",
        details: validation.issues
      }
    };
  }

  return {
    status: 202,
    body: {
      code: "QUERY_ACCEPTED",
      message:
        "Request validated. Query pipeline execution will be added in the next tasks."
    }
  };
}
