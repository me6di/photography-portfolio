import { assertSameOrigin } from "@/server/auth/origin";
import { requireAdminSession } from "@/server/auth/session";
import {
  emptyToUndefined,
  getFormString,
  getRequiredFile,
  parseFormData,
  parseOptionalBooleanField,
  parseWithSchema,
} from "@/server/http/request";
import {
  ADMIN_API_HEADERS,
  apiError,
  apiSuccess,
} from "@/server/http/response";
import {
  createCollection,
  getAdminCollections,
} from "@/server/services/collection.service";
import { createCollectionSchema } from "@/server/validators/collection.validator";

export async function GET(): Promise<Response> {
  try {
    await requireAdminSession();
    const collections = await getAdminCollections();
    return apiSuccess(collections, 200, ADMIN_API_HEADERS);
  } catch (error) {
    return apiError(error, ADMIN_API_HEADERS);
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    assertSameOrigin(request);
    await requireAdminSession();

    const formData = await parseFormData(request);
    const cover = getRequiredFile(formData, "cover");
    const input = parseWithSchema(createCollectionSchema, {
      title: getFormString(formData, "title"),
      slug: emptyToUndefined(getFormString(formData, "slug")),
      description: emptyToUndefined(getFormString(formData, "description")),
      isPublished: parseOptionalBooleanField(
        getFormString(formData, "isPublished"),
        "isPublished",
      ),
    });

    const collection = await createCollection(input, cover);
    return apiSuccess(collection, 201, ADMIN_API_HEADERS);
  } catch (error) {
    return apiError(error, ADMIN_API_HEADERS);
  }
}
