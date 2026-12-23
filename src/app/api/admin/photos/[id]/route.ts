import { assertSameOrigin } from "@/server/auth/origin";
import { requireAdminSession } from "@/server/auth/session";
import { parseJsonBody, parseWithSchema } from "@/server/http/request";
import {
  ADMIN_API_HEADERS,
  apiError,
  apiSuccess,
} from "@/server/http/response";
import { deletePhoto, updatePhoto } from "@/server/services/photo.service";
import { updatePhotoSchema } from "@/server/validators/photo.validator";

interface PhotoRouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(
  request: Request,
  context: PhotoRouteContext,
): Promise<Response> {
  try {
    assertSameOrigin(request);
    await requireAdminSession();
    const { id } = await context.params;

    const body = await parseJsonBody(request);
    const input = parseWithSchema(updatePhotoSchema, body);
    const photo = await updatePhoto(id, input);

    return apiSuccess(photo, 200, ADMIN_API_HEADERS);
  } catch (error) {
    return apiError(error, ADMIN_API_HEADERS);
  }
}

export async function DELETE(
  request: Request,
  context: PhotoRouteContext,
): Promise<Response> {
  try {
    assertSameOrigin(request);
    await requireAdminSession();
    const { id } = await context.params;
    await deletePhoto(id);
    return apiSuccess({ deleted: true }, 200, ADMIN_API_HEADERS);
  } catch (error) {
    return apiError(error, ADMIN_API_HEADERS);
  }
}
