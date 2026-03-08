import { describe, expect, it } from "vitest";
import { loadOpenApiContract } from "./setup/openapi-client.js";

describe("transactions contract", () => {
  it("includes /v1/transactions path", () => {
    const spec = loadOpenApiContract();
    expect(spec).toContain("/v1/transactions");
    expect(spec).toContain("CreateTransactionRequest");
  });
});


