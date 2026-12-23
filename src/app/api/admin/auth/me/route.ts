import { requireAdminSession } from "@/server/auth/session";
import {
  ADMIN_API_HEADERS,
  apiError,
  apiSuccess,
} from "@/server/http/response";

export async function GET(): Promise<Response> {
  try {
    const session = await requireAdminSession();

    return apiSuccess(
      { id: session.id, email: session.email },
      200,
      ADMIN_API_HEADERS,
    );
  } catch (error) {
    return apiError(error, ADMIN_API_HEADERS);
  }
}
