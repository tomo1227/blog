import { expect, test } from "bun:test";

test("Hono routes return the expected statuses", async () => {
  const cases = [
    { path: "/", expect: { status: 200 } },
    { path: "/posts/hello", expect: { status: 200 } },
    { path: "/robots.txt", expect: { status: 200 } },
    { path: "/posts/ci-missing-post", expect: { status: 404 } },
  ];

  const check = Bun.spawn(
    ["hono", "batch", "-", "--runtime", "vite", "--compact"],
    {
      stdin: new Blob([cases.map((item) => JSON.stringify(item)).join("\n")]),
      stderr: "inherit",
      timeout: 55_000,
    },
  );

  const [exitCode, output] = await Promise.all([check.exited, check.stdout.text()]);
  expect(exitCode, output).toBe(0);
  // A completed Hono batch can exit successfully even when expectations fail.
  expect(JSON.parse(output)).toMatchObject({
    ok: true,
    data: { summary: { total: cases.length, failed: 0 } },
  });
}, 60_000);
