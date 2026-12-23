import { assertSameOrigin } from "@/server/auth/origin";
import { requireAdminSession } from "@/server/auth/session";
import {
  ADMIN_API_HEADERS,
  apiError,
  apiSuccess,
} from "@/server/http/response";
import { deleteProfilePhoto } from "@/server/services/profile.service";

interface ProfilePhotoRouteContext {
  params: Promise<{ id: string }>;
}

export async function DELETE(
  request: Request,
  context: ProfilePhotoRouteContext,
): Promise<Response> {
  try {
    assertSameOrigin(request);
    await requireAdminSession();
    const { id } = await context.params;
    await deleteProfilePhoto(id);
    return apiSuccess({ deleted: true }, 200, ADMIN_API_HEADERS);
  } catch (error) {
    return apiError(error, ADMIN_API_HEADERS);
  }
}
