import { Elysia } from "elysia";

export const healthRoutes = new Elysia({ name: "health" }).get("/health", ({ set }) => {
  set.headers["cache-control"] = "no-store";
  return { status: "ok", service: "aurelia-api", runtime: process.versions.bun ? "bun" : "node" };
});
