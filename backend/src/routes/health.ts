import { Elysia } from "elysia";

export const healthRoutes = new Elysia({ name: "health" })
  // Visitors who open the API address directly should not think it is broken.
  .get("/", () => ({ service: "aurelia-api", status: "ok", endpoints: ["GET /health", "POST /api/contact"] }))
  .get("/health", ({ set }) => {
    set.headers["cache-control"] = "no-store";
    return { status: "ok", service: "aurelia-api", runtime: process.versions.bun ? "bun" : "node" };
  });
