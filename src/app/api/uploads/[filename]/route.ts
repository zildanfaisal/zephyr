import { readStoredUpload } from "@/lib/uploads";
import { uploadFilenameSchema } from "@/lib/validation/upload";

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  const { filename } = await params;
  if (!uploadFilenameSchema.safeParse(filename).success) {
    return new Response("Not found", { status: 404 });
  }

  let bytes: Buffer;
  try {
    bytes = await readStoredUpload(filename);
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") {
      return new Response("Not found", { status: 404 });
    }

    throw error;
  }

  const contentType = filename.endsWith(".png")
    ? "image/png"
    : filename.endsWith(".webp")
      ? "image/webp"
      : filename.endsWith(".pdf")
        ? "application/pdf"
        : "image/jpeg";

  return new Response(new Uint8Array(bytes), {
    headers: {
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Length": String(bytes.length),
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Content-Type": contentType,
      ...(contentType === "application/pdf"
        ? { "Content-Disposition": 'attachment; filename="cv.pdf"' }
        : {}),
      "X-Content-Type-Options": "nosniff",
    },
  });
}
