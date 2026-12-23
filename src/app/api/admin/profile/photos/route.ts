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
import { addProfilePhoto } from "@/server/services/profile.service";
import { profilePhotoMetadataSchema } from "@/server/validators/profile.validator";

export async function POST(request: Request): Promise<Response> {
  try {
    assertSameOrigin(request);
    await requireAdminSession();

    const formData = await parseFormData(request);
    const file = getRequiredFile(formData, "file");
    const metadata = parseWithSchema(profilePhotoMetadataSchema, {
      altText: emptyToUndefined(getFormString(formData, "altText")),
    });

    const profile = await addProfilePhoto(file, metadata.altText);
    return apiSuccess(profile, 201, ADMIN_API_HEADERS);
  } catch (error) {
    return apiError(error, ADMIN_API_HEADERS);
  }
}
