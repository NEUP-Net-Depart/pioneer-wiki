import { describe, expect, it } from "vitest";
import { GET } from "@/app/graph/route";

describe("archived tree of life", () => {
  it.each(["/graph", "/graph?view=list"])("takes bookmarks for %s to the museum catalogue", (path) => {
    const response = GET(new Request(new URL(path, "https://wiki.example")));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://wiki.example/museum#contents");
  });
});
