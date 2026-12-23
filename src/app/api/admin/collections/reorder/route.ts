import { assertSameOrigin } from "@/server/auth/origin";
import { requireAdminSession } from "@/server/auth/session";
import { parseJsonBody, parseWithSchema } from "@/server/http/request";
import {
  ADMIN_API_HEADERS,
  apiError,
  apiSuccess,
} from "@/server/http/response";
import { reorderCollections } from "@/server/services/collection.service";
import { reorderBodySchema } from "@/server/validators/common.validator";

export async function PUT(request: Request): Promise<Response> {
  try {
    assertSameOrigin(request);
    await requireAdminSession();

    const body = await parseJsonBody(request);
    const input = parseWithSchema(reorderBodySchema, body);
    const collections = await reorderCollections(input.orderedIds);

    return apiSuccess(collections, 200, ADMIN_API_HEADERS);
  } catch (error) {
    return apiError(error, ADMIN_API_HEADERS);
  }
}
