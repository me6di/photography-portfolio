import { assertSameOrigin } from "@/server/auth/origin";
import { requireAdminSession } from "@/server/auth/session";
import { parseJsonBody, parseWithSchema } from "@/server/http/request";
import {
  ADMIN_API_HEADERS,
  apiError,
  apiSuccess,
} from "@/server/http/response";
import { reorderCollectionPhotos } from "@/server/services/photo.service";
import { reorderBodySchema } from "@/server/validators/common.validator";

interface CollectionPhotosReorderRouteContext {
  params: Promise<{ id: string }>;
}

export async function PUT(
  request: Request,
  context: CollectionPhotosReorderRouteContext,
): Promise<Response> {
  try {
    assertSameOrigin(request);
    await requireAdminSession();
    const { id } = await context.params;

    const body = await parseJsonBody(request);
    const input = parseWithSchema(reorderBodySchema, body);
    const photos = await reorderCollectionPhotos(id, input.orderedIds);

    return apiSuccess(photos, 200, ADMIN_API_HEADERS);
  } catch (error) {
    return apiError(error, ADMIN_API_HEADERS);
  }
}
