import { describe, expect, it } from "vitest";
import { loadOpenApiContract } from "./setup/openapi-client.js";

describe("telegram link contract", () => {
  it("includes /v1/telegram/link path", () => {
    const spec = loadOpenApiContract();
    expect(spec).toContain("/v1/telegram/link");
    expect(spec).toContain("LinkTelegramRequest");
  });
});


