import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { MAX_IMAGE_BYTES, uploadFilenameSchema } from "@/lib/validation/upload";

type DetectedImage = {
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  extension: "jpg" | "png" | "webp";
};

export type InspectedImage = DetectedImage & {
  bytes: Buffer;
};

export type ImageInspection =
  | { success: true; image: InspectedImage }
  | { success: false; error: string };

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}

function uploadDirectory(): string {
  const configuredDirectory = process.env.UPLOAD_DIR;
  if (!configuredDirectory?.trim()) {
    throw new Error("UPLOAD_DIR must be set to store uploaded images.");
  }

  return path.resolve(
    /*turbopackIgnore: true*/ process.cwd(),
    configuredDirectory,
  );
}

function detectImageType(bytes: Buffer): DetectedImage | null {
  const isPng =
    bytes.length >= 33 &&
    bytes.subarray(0, 8).equals(
      Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    ) &&
    bytes.toString("ascii", 12, 16) === "IHDR" &&
    bytes.readUInt32BE(16) > 0 &&
    bytes.readUInt32BE(20) > 0 &&
    bytes.subarray(-12).equals(
      Buffer.from([0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]),
    );
  if (isPng) {
    return { mimeType: "image/png", extension: "png" };
  }

  const isJpeg =
    bytes.length >= 4 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff &&
    bytes[bytes.length - 2] === 0xff &&
    bytes[bytes.length - 1] === 0xd9;
  if (isJpeg) {
    return { mimeType: "image/jpeg", extension: "jpg" };
  }

  const webpChunk = bytes.toString("ascii", 12, 16);
  const isWebp =
    bytes.length >= 30 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP" &&
    bytes.readUInt32LE(4) + 8 === bytes.length &&
    ["VP8 ", "VP8L", "VP8X"].includes(webpChunk);
  if (isWebp) {
    return { mimeType: "image/webp", extension: "webp" };
  }

  return null;
}

export async function inspectImageUpload(
  file: File,
): Promise<ImageInspection> {
  if (file.size === 0) {
    return { success: false, error: "File gambar kosong." };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return { success: false, error: "Ukuran gambar maksimal 2 MB." };
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.length !== file.size) {
    return { success: false, error: "Isi file gambar tidak dapat dibaca." };
  }

  const detectedImage = detectImageType(bytes);
  if (!detectedImage) {
    return {
      success: false,
      error: "Isi file tidak cocok dengan gambar JPG, PNG, atau WebP.",
    };
  }

  const declaredMime =
    file.type.toLowerCase() === "image/jpg"
      ? "image/jpeg"
      : file.type.toLowerCase();
  if (declaredMime && declaredMime !== detectedImage.mimeType) {
    return {
      success: false,
      error: "Tipe file tidak cocok dengan isi gambar.",
    };
  }

  return {
    success: true,
    image: { ...detectedImage, bytes },
  };
}

export async function saveImageUpload(image: InspectedImage): Promise<string> {
  const filename = `${randomUUID()}.${image.extension}`;
  const directory = uploadDirectory();
  const fullPath = path.join(/*turbopackIgnore: true*/ directory, filename);

  await mkdir(directory, { recursive: true, mode: 0o750 });
  try {
    await writeFile(fullPath, image.bytes, { flag: "wx", mode: 0o640 });
  } catch (error) {
    if (!isNodeError(error) || error.code !== "EEXIST") {
      await removeFilePath(fullPath);
    }
    throw error;
  }

  return `/api/uploads/${filename}`;
}

function getManagedFilename(imageUrl: string): string | null {
  const prefix = "/api/uploads/";
  if (!imageUrl.startsWith(prefix)) {
    return null;
  }

  const filename = imageUrl.slice(prefix.length);
  return uploadFilenameSchema.safeParse(filename).success ? filename : null;
}

async function removeFilePath(fullPath: string): Promise<void> {
  try {
    await unlink(fullPath);
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") {
      return;
    }

    console.error("Failed to remove project image upload.", {
      path: fullPath,
      error,
    });
  }
}

export async function deleteStoredUpload(
  imageUrl: string | null,
): Promise<void> {
  if (!imageUrl) {
    return;
  }

  const filename = getManagedFilename(imageUrl);
  if (!filename) {
    if (imageUrl.startsWith("/api/uploads/")) {
      console.error("Refusing to remove an invalid managed upload URL.", {
        imageUrl,
      });
    }
    return;
  }

  try {
    await unlink(
      path.join(/*turbopackIgnore: true*/ uploadDirectory(), filename),
    );
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") {
      return;
    }

    console.error("Failed to remove project image upload.", {
      filename,
      error,
    });
  }
}

export async function deleteStoredUploads(
  imageUrls: Array<string | null>,
): Promise<void> {
  for (const imageUrl of new Set(imageUrls)) {
    await deleteStoredUpload(imageUrl);
  }
}

export async function readStoredUpload(filename: string): Promise<Buffer> {
  if (!uploadFilenameSchema.safeParse(filename).success) {
    throw new Error("Invalid upload filename.");
  }

  return readFile(
    path.join(/*turbopackIgnore: true*/ uploadDirectory(), filename),
  );
}
