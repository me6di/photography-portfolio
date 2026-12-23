import { checkDatabaseHealth } from "@/server/services/health";

export async function GET(): Promise<Response> {
  try {
    const isHealthy = await checkDatabaseHealth();

    if (!isHealthy) {
      return Response.json({ ok: false, status: "unhealthy" }, { status: 503 });
    }

    return Response.json({ ok: true, status: "healthy" });
  } catch {
    return Response.json({ ok: false, status: "unhealthy" }, { status: 503 });
  }
}
