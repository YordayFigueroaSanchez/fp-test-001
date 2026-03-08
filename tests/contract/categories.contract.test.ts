import { describe, expect, it } from "vitest";
import { loadOpenApiContract } from "./setup/openapi-client.js";

describe("categories contract", () => {
  it("includes /v1/categories path", () => {
    const spec = loadOpenApiContract();
    expect(spec).toContain("/v1/categories");
    expect(spec).toContain("CreateCategoryRequest");
  });
});


