import { assertSameOrigin } from "@/server/auth/origin";
import { requireAdminSession } from "@/server/auth/session";
import { getRequiredFile, parseFormData } from "@/server/http/request";
import {
  ADMIN_API_HEADERS,
  apiError,
  apiSuccess,
} from "@/server/http/response";
import {
  deleteProfileFavicon,
  uploadProfileFavicon,
} from "@/server/services/profile.service";

export async function POST(request: Request): Promise<Response> {
  try {
    assertSameOrigin(request);
    await requireAdminSession();

    const formData = await parseFormData(request);
    const file = getRequiredFile(formData, "file");
    const profile = await uploadProfileFavicon(file);

    return apiSuccess(profile, 200, ADMIN_API_HEADERS);
  } catch (error) {
    return apiError(error, ADMIN_API_HEADERS);
  }
}

export async function DELETE(request: Request): Promise<Response> {
  try {
    assertSameOrigin(request);
    await requireAdminSession();
    const profile = await deleteProfileFavicon();
    return apiSuccess(profile, 200, ADMIN_API_HEADERS);
  } catch (error) {
    return apiError(error, ADMIN_API_HEADERS);
  }
}
