import { Elysia } from "elysia";
import { createApp } from "./create-app";
import { loadEnv } from "./config/env";

// Vercel entrypoint. The platform detects the Elysia import and serves this default export,
// so it must not call listen(). Local development binds a port in dev.ts instead.
export default new Elysia().use(createApp(loadEnv()));
