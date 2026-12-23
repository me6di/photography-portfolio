import { assertSameOrigin } from "@/server/auth/origin";
import { requireAdminSession } from "@/server/auth/session";
import {
  emptyToUndefined,
  getFormString,
  getOptionalFile,
  isMultipartRequest,
  parseFormData,
  parseJsonBody,
  parseOptionalBooleanField,
  parseWithSchema,
} from "@/server/http/request";
import {
  ADMIN_API_HEADERS,
  apiError,
  apiSuccess,
} from "@/server/http/response";
import {
  deleteCollection,
  getAdminCollectionById,
  updateCollection,
} from "@/server/services/collection.service";
import { updateCollectionSchema } from "@/server/validators/collection.validator";

interface CollectionRouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(
  _request: Request,
  context: CollectionRouteContext,
): Promise<Response> {
  try {
    await requireAdminSession();
    const { id } = await context.params;
    const collection = await getAdminCollectionById(id);
    return apiSuccess(collection, 200, ADMIN_API_HEADERS);
  } catch (error) {
    return apiError(error, ADMIN_API_HEADERS);
  }
}

export async function PATCH(
  request: Request,
  context: CollectionRouteContext,
): Promise<Response> {
  try {
    assertSameOrigin(request);
    await requireAdminSession();
    const { id } = await context.params;

    if (isMultipartRequest(request)) {
      const formData = await parseFormData(request);
      const cover = getOptionalFile(formData, "cover");
      const descriptionValue = getFormString(formData, "description");
      const input = parseWithSchema(updateCollectionSchema, {
        title: emptyToUndefined(getFormString(formData, "title")),
        slug: emptyToUndefined(getFormString(formData, "slug")),
        description:
          descriptionValue === undefined
            ? undefined
            : descriptionValue.trim() === ""
              ? null
              : descriptionValue,
        isPublished: parseOptionalBooleanField(
          getFormString(formData, "isPublished"),
          "isPublished",
        ),
      });

      const collection = await updateCollection(id, input, cover);
      return apiSuccess(collection, 200, ADMIN_API_HEADERS);
    }

    const body = await parseJsonBody(request);
    const input = parseWithSchema(updateCollectionSchema, body);
    const collection = await updateCollection(id, input);
    return apiSuccess(collection, 200, ADMIN_API_HEADERS);
  } catch (error) {
    return apiError(error, ADMIN_API_HEADERS);
  }
}

export async function DELETE(
  request: Request,
  context: CollectionRouteContext,
): Promise<Response> {
  try {
    assertSameOrigin(request);
    await requireAdminSession();
    const { id } = await context.params;
    await deleteCollection(id);
    return apiSuccess({ deleted: true }, 200, ADMIN_API_HEADERS);
  } catch (error) {
    return apiError(error, ADMIN_API_HEADERS);
  }
}
