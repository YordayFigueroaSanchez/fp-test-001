import fs from "node:fs";
import path from "node:path";

export function loadOpenApiContract(): string {
  const contractPath = path.join(process.cwd(), "specs", "001-base-datos", "contracts", "api.openapi.yaml");
  return fs.readFileSync(contractPath, "utf8");
}
