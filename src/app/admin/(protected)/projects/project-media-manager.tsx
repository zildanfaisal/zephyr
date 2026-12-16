"use client";

import Image from "next/image";
import { useActionState } from "react";
import {
  addProjectImageAction,
  deleteProjectImageAction,
  replaceProjectImageAction,
  updateProjectImageAction,
  uploadProjectThumbnailAction,
  type ProjectMediaActionState,
} from "@/app/actions/project-media";

type ProjectImageItem = {
  id: number;
  imageUrl: string;
  captionIdn: string | null;
  captionEn: string | null;
  sortOrder: number;
};

function ActionFeedback({
  state,
}: {
  state: ProjectMediaActionState | undefined;
}) {
  if (!state?.error && !state?.success) {
    return null;
  }

  return (
    <p
      aria-live="polite"
      className={`mt-3 text-sm ${state.error ? "text-red-700" : "text-green-700"}`}
      role={state.error ? "alert" : "status"}
    >
      {state.error ?? state.success}
    </p>
  );
}

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) {
    return null;
  }

  return (
    <p className="mt-1 text-sm text-red-700" role="alert">
      {messages[0]}
    </p>
  );
}

const inputClassName =
  "mt-1 w-full rounded-md border border-slate-500 px-3 py-2 text-sm";
const imageAccept = ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp";

function ThumbnailForm({
  projectId,
  projectTitle,
  thumbnailUrl,
}: {
  projectId: number;
  projectTitle: string;
  thumbnailUrl: string | null;
}) {
  const [state, formAction, pending] = useActionState(
    uploadProjectThumbnailAction,
    undefined,
  );

  return (
    <section className="rounded-lg border p-5">
      <h2 className="text-lg font-medium">Thumbnail</h2>
      {thumbnailUrl ? (
        <Image
          alt={`Thumbnail ${projectTitle}`}
          className="mt-4 max-h-72 w-auto rounded-md border object-contain"
          height={450}
          src={thumbnailUrl}
          unoptimized
          width={800}
        />
      ) : (
        <p className="mt-2 text-sm text-slate-600">
          Belum ada thumbnail untuk project ini.
        </p>
      )}
      <form action={formAction} className="mt-4 max-w-xl space-y-3">
        <input name="projectId" type="hidden" value={projectId} />
        <div>
          <label className="block text-sm font-medium" htmlFor="project-thumbnail">
            {thumbnailUrl ? "Pilih thumbnail pengganti" : "Pilih thumbnail"}
          </label>
          <input
            accept={imageAccept}
            className={inputClassName}
            id="project-thumbnail"
            name="file"
            required
            type="file"
          />
          <p className="mt-1 text-xs text-slate-600">
            JPG, PNG, atau WebP; maksimal 2 MB.
          </p>
          <FieldError messages={state?.fieldErrors?.file} />
        </div>
        <ActionFeedback state={state} />
        <button
          className="rounded-md border border-slate-500 px-4 py-2 text-sm font-medium disabled:opacity-60"
          disabled={pending}
          type="submit"
        >
          {pending ? "Mengunggah..." : "Simpan thumbnail"}
        </button>
      </form>
    </section>
  );
}

function AddGalleryImageForm({
  projectId,
  initialSortOrder,
}: {
  projectId: number;
  initialSortOrder: number;
}) {
  const [state, formAction, pending] = useActionState(
    addProjectImageAction,
    undefined,
  );

  return (
    <form action={formAction} className="mt-4 space-y-4 rounded-lg border p-5">
      <h3 className="font-medium">Tambah gambar galeri</h3>
      <input name="projectId" type="hidden" value={projectId} />
      <div>
        <label className="block text-sm font-medium" htmlFor="gallery-file">
          File gambar
        </label>
        <input
          accept={imageAccept}
          className={inputClassName}
          id="gallery-file"
          name="file"
          required
          type="file"
        />
        <p className="mt-1 text-xs text-slate-600">
          JPG, PNG, atau WebP; maksimal 2 MB per gambar.
        </p>
        <FieldError messages={state?.fieldErrors?.file} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-sm font-medium" htmlFor="captionIdn-new">
            Caption Indonesia (opsional)
          </label>
          <input
            className={inputClassName}
            id="captionIdn-new"
            maxLength={191}
            name="captionIdn"
          />
          <FieldError messages={state?.fieldErrors?.captionIdn} />
        </div>
        <div>
          <label className="block text-sm font-medium" htmlFor="captionEn-new">
            Caption English (opsional)
          </label>
          <input
            className={inputClassName}
            id="captionEn-new"
            maxLength={191}
            name="captionEn"
          />
          <FieldError messages={state?.fieldErrors?.captionEn} />
        </div>
        <div>
          <label className="block text-sm font-medium" htmlFor="sortOrder-new">
            Urutan
          </label>
          <input
            className={inputClassName}
            defaultValue={initialSortOrder}
            id="sortOrder-new"
            min={0}
            name="sortOrder"
            required
            type="number"
          />
          <FieldError messages={state?.fieldErrors?.sortOrder} />
        </div>
      </div>
      <ActionFeedback state={state} />
      <button
        className="rounded-md bg-blue-800 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {pending ? "Mengunggah..." : "Tambah gambar"}
      </button>
    </form>
  );
}

function GalleryImageCard({
  image,
  projectId,
  projectTitle,
}: {
  image: ProjectImageItem;
  projectId: number;
  projectTitle: string;
}) {
  const [metadataState, metadataAction, metadataPending] = useActionState(
    updateProjectImageAction,
    undefined,
  );
  const [replaceState, replaceAction, replacePending] = useActionState(
    replaceProjectImageAction,
    undefined,
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteProjectImageAction,
    undefined,
  );

  return (
    <li className="rounded-lg border p-5">
      <Image
        alt={image.captionIdn || image.captionEn || `Gambar galeri ${projectTitle}`}
        className="max-h-72 w-auto rounded-md border object-contain"
        height={450}
        src={image.imageUrl}
        unoptimized
        width={800}
      />
      <form action={metadataAction} className="mt-4 space-y-4">
        <input name="projectId" type="hidden" value={projectId} />
        <input name="imageId" type="hidden" value={image.id} />
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              className="block text-sm font-medium"
              htmlFor={`captionIdn-${image.id}`}
            >
              Caption Indonesia
            </label>
            <input
              className={inputClassName}
              defaultValue={image.captionIdn ?? ""}
              id={`captionIdn-${image.id}`}
              maxLength={191}
              name="captionIdn"
            />
            <FieldError messages={metadataState?.fieldErrors?.captionIdn} />
          </div>
          <div>
            <label
              className="block text-sm font-medium"
              htmlFor={`captionEn-${image.id}`}
            >
              Caption English
            </label>
            <input
              className={inputClassName}
              defaultValue={image.captionEn ?? ""}
              id={`captionEn-${image.id}`}
              maxLength={191}
              name="captionEn"
            />
            <FieldError messages={metadataState?.fieldErrors?.captionEn} />
          </div>
          <div>
            <label
              className="block text-sm font-medium"
              htmlFor={`sortOrder-${image.id}`}
            >
              Urutan
            </label>
            <input
              className={inputClassName}
              defaultValue={image.sortOrder}
              id={`sortOrder-${image.id}`}
              min={0}
              name="sortOrder"
              required
              type="number"
            />
            <FieldError messages={metadataState?.fieldErrors?.sortOrder} />
          </div>
        </div>
        <ActionFeedback state={metadataState} />
        <button
          className="rounded-md border border-slate-500 px-4 py-2 text-sm font-medium disabled:opacity-60"
          disabled={metadataPending}
          type="submit"
        >
          {metadataPending ? "Menyimpan..." : "Simpan caption dan urutan"}
        </button>
      </form>

      <form action={replaceAction} className="mt-5 border-t border-slate-200 pt-4">
        <input name="projectId" type="hidden" value={projectId} />
        <input name="imageId" type="hidden" value={image.id} />
        <label
          className="block text-sm font-medium"
          htmlFor={`replace-${image.id}`}
        >
          Ganti file gambar
        </label>
        <input
          accept={imageAccept}
          className={inputClassName}
          id={`replace-${image.id}`}
          name="file"
          required
          type="file"
        />
        <p className="mt-1 text-xs text-slate-600">
          JPG, PNG, atau WebP; maksimal 2 MB.
        </p>
        <FieldError messages={replaceState?.fieldErrors?.file} />
        <ActionFeedback state={replaceState} />
        <button
          className="mt-3 rounded-md border border-slate-500 px-4 py-2 text-sm font-medium disabled:opacity-60"
          disabled={replacePending}
          type="submit"
        >
          {replacePending ? "Mengganti..." : "Ganti gambar"}
        </button>
      </form>

      <form
        action={deleteAction}
        className="mt-4 border-t border-slate-200 pt-4"
        onSubmit={(event) => {
          if (!window.confirm("Hapus gambar ini dari galeri project?")) {
            event.preventDefault();
          }
        }}
      >
        <input name="projectId" type="hidden" value={projectId} />
        <input name="imageId" type="hidden" value={image.id} />
        <ActionFeedback state={deleteState} />
        <button
          className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-700 disabled:opacity-60"
          disabled={deletePending}
          type="submit"
        >
          {deletePending ? "Menghapus..." : "Hapus gambar"}
        </button>
      </form>
    </li>
  );
}

export function ProjectMediaManager({
  projectId,
  projectTitle,
  thumbnailUrl,
  images,
}: {
  projectId: number;
  projectTitle: string;
  thumbnailUrl: string | null;
  images: ProjectImageItem[];
}) {
  return (
    <section className="mt-10 space-y-8 border-t border-slate-200 pt-8">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Media project</h2>
        <p className="mt-2 text-sm text-slate-600">
          File disimpan di UPLOAD_DIR, diperiksa dari isi file, dan dibatasi
          maksimal 2 MB per gambar.
        </p>
      </div>
      <ThumbnailForm
        projectId={projectId}
        projectTitle={projectTitle}
        thumbnailUrl={thumbnailUrl}
      />
      <section>
        <h2 className="text-lg font-medium">Galeri</h2>
        {images.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">
            Belum ada gambar galeri.
          </p>
        ) : (
          <ul className="mt-4 space-y-4">
            {images.map((image) => (
              <GalleryImageCard
                image={image}
                key={image.id}
                projectId={projectId}
                projectTitle={projectTitle}
              />
            ))}
          </ul>
        )}
        <AddGalleryImageForm
          initialSortOrder={images.length}
          projectId={projectId}
        />
      </section>
    </section>
  );
}
