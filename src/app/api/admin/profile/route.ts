import { assertSameOrigin } from "@/server/auth/origin";
import { requireAdminSession } from "@/server/auth/session";
import { parseJsonBody, parseWithSchema } from "@/server/http/request";
import {
  ADMIN_API_HEADERS,
  apiError,
  apiSuccess,
} from "@/server/http/response";
import {
  getAdminProfile,
  updateProfile,
} from "@/server/services/profile.service";
import { updateProfileSchema } from "@/server/validators/profile.validator";

export async function GET(): Promise<Response> {
  try {
    await requireAdminSession();
    const profile = await getAdminProfile();
    return apiSuccess(profile, 200, ADMIN_API_HEADERS);
  } catch (error) {
    return apiError(error, ADMIN_API_HEADERS);
  }
}

export async function PATCH(request: Request): Promise<Response> {
  try {
    assertSameOrigin(request);
    await requireAdminSession();

    const body = await parseJsonBody(request);
    const input = parseWithSchema(updateProfileSchema, body);
    const profile = await updateProfile(input);

    return apiSuccess(profile, 200, ADMIN_API_HEADERS);
  } catch (error) {
    return apiError(error, ADMIN_API_HEADERS);
  }
}
