import { assertSameOrigin } from "@/server/auth/origin";
import { requireAdminSession } from "@/server/auth/session";
import {
  emptyToUndefined,
  getFormString,
  getRequiredFile,
  parseFormData,
  parseWithSchema,
} from "@/server/http/request";
import {
  ADMIN_API_HEADERS,
  apiError,
  apiSuccess,
} from "@/server/http/response";
import { addPhotoToCollection } from "@/server/services/photo.service";
import { createPhotoMetadataSchema } from "@/server/validators/photo.validator";

interface CollectionPhotosRouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(
  request: Request,
  context: CollectionPhotosRouteContext,
): Promise<Response> {
  try {
    assertSameOrigin(request);
    await requireAdminSession();
    const { id } = await context.params;

    const formData = await parseFormData(request);
    const file = getRequiredFile(formData, "file");
    const metadata = parseWithSchema(createPhotoMetadataSchema, {
      title: emptyToUndefined(getFormString(formData, "title")),
      description: emptyToUndefined(getFormString(formData, "description")),
    });

    const photo = await addPhotoToCollection(id, file, metadata);
    return apiSuccess(photo, 201, ADMIN_API_HEADERS);
  } catch (error) {
    return apiError(error, ADMIN_API_HEADERS);
  }
}
