import { pingDatabase } from "@/server/repositories/health";

export async function checkDatabaseHealth(): Promise<boolean> {
  try {
    await pingDatabase();
    return true;
  } catch {
    return false;
  }
}
