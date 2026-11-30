export interface HealthResponse {
  status: "ok";
  service: string;
  runtime: "bun" | "node";
}
