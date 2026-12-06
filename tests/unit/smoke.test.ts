import { describe, expect, it } from "vitest";
import { theme } from "@/components/layout/theme";

describe("smoke", () => {
  it("resolves the @/ alias and loads the Mantine theme", () => {
    expect(theme.primaryColor).toBe("brand");
    expect(theme.colors?.brand).toHaveLength(10);
  });
});
