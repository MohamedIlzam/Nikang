import { ApiError, apiRequest } from "@/lib/api/httpClient";
import type { CreateListingImageInput } from "@/types/marketplace";

interface PresignUploadResponse {
  readonly objectKey: string;
  readonly uploadUrl: string;
  readonly publicUrl: string;
  readonly expiresAt: string;
  readonly requiredHeaders: Readonly<Record<string, string>>;
}

/**
 * Uploads an image directly to S3-compatible storage (MinIO locally) using a
 * backend-issued presigned PUT URL. Only used in `NEXT_PUBLIC_DATA_MODE=api`.
 */
export const mediaService = {
  async uploadListingImage(file: File): Promise<CreateListingImageInput> {
    const contentType = file.type || "image/jpeg";
    const presign = await apiRequest<PresignUploadResponse>("/media/presign", {
      method: "POST",
      body: {
        contentType,
        sizeBytes: file.size,
        filename: file.name || "photo.jpg",
      },
    });

    const putResponse = await fetch(presign.uploadUrl, {
      method: "PUT",
      headers: {
        ...presign.requiredHeaders,
        "Content-Type": contentType,
      },
      body: file,
    });

    if (!putResponse.ok) {
      throw new ApiError(
        `Photo upload failed (${putResponse.status}). Please try again.`,
        putResponse.status,
        "UPLOAD_FAILED"
      );
    }

    return {
      url: presign.publicUrl,
      alt: file.name.replace(/\.[^.]+$/, "") || "Listing photo",
      objectKey: presign.objectKey,
      contentType,
      sizeBytes: file.size,
    };
  },
};
