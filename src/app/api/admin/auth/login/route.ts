import { assertSameOrigin } from "@/server/auth/origin";
import { getClientIp } from "@/server/auth/rate-limit";
import {
  ADMIN_API_HEADERS,
  apiError,
  apiSuccess,
} from "@/server/http/response";
import { parseJsonBody, parseWithSchema } from "@/server/http/request";
import { login } from "@/server/services/auth.service";
import { loginSchema } from "@/server/validators/auth.validator";

export async function POST(request: Request): Promise<Response> {
  try {
    assertSameOrigin(request);

    const body = await parseJsonBody(request);
    const input = parseWithSchema(loginSchema, body);
    const admin = await login(input, getClientIp(request));

    return apiSuccess(admin, 200, ADMIN_API_HEADERS);
  } catch (error) {
    return apiError(error, ADMIN_API_HEADERS);
  }
}
