import { assertSameOrigin } from "@/server/auth/origin";
import {
  ADMIN_API_HEADERS,
  apiError,
  apiSuccess,
} from "@/server/http/response";
import { logout } from "@/server/services/auth.service";

export async function POST(request: Request): Promise<Response> {
  try {
    assertSameOrigin(request);
    await logout();

    return apiSuccess({ loggedOut: true }, 200, ADMIN_API_HEADERS);
  } catch (error) {
    return apiError(error, ADMIN_API_HEADERS);
  }
}
