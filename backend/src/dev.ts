import { createApp } from "./create-app";
import { loadEnv } from "./config/env";

const env = loadEnv();
createApp(env).listen(env.port);
console.log(`AURELIA API listening on http://localhost:${env.port}`);
