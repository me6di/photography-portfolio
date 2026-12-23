import { assertSameOrigin } from "@/server/auth/origin";
import { requireAdminSession } from "@/server/auth/session";
import { parseJsonBody, parseWithSchema } from "@/server/http/request";
import {
  ADMIN_API_HEADERS,
  apiError,
  apiSuccess,
} from "@/server/http/response";
import { changePassword } from "@/server/services/auth.service";
import { changePasswordSchema } from "@/server/validators/auth.validator";

export async function POST(request: Request): Promise<Response> {
  try {
    assertSameOrigin(request);
    const session = await requireAdminSession();

    const body = await parseJsonBody(request);
    const input = parseWithSchema(changePasswordSchema, body);
    const admin = await changePassword(session.id, input);

    return apiSuccess(admin, 200, ADMIN_API_HEADERS);
  } catch (error) {
    return apiError(error, ADMIN_API_HEADERS);
  }
}
