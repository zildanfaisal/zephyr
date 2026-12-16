"use client";

import Image from "next/image";
import { useActionState } from "react";
import {
  removeProfileMediaAction,
  uploadProfileCvAction,
  uploadProfilePhotoAction,
  type ProfileMediaActionState,
} from "@/app/actions/profile-media";

function ActionFeedback({
  state,
}: {
  state: ProfileMediaActionState | undefined;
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
  "mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm";

function ProfilePhotoManager({ photoUrl }: { photoUrl: string | null }) {
  const [uploadState, uploadAction, uploadPending] = useActionState(
    uploadProfilePhotoAction,
    undefined,
  );
  const [removeState, removeAction, removePending] = useActionState(
    removeProfileMediaAction,
    undefined,
  );

  return (
    <section className="rounded-lg border p-5">
      <h2 className="text-lg font-medium">Foto profile</h2>
      {photoUrl ? (
        <Image
          alt="Foto profile"
          className="mt-4 max-h-72 w-auto rounded-md border object-contain"
          height={480}
          src={photoUrl}
          unoptimized
          width={480}
        />
      ) : (
        <p className="mt-2 text-sm text-slate-600">Belum ada foto profile.</p>
      )}
      <form action={uploadAction} className="mt-4 max-w-xl">
        <label className="block text-sm font-medium" htmlFor="profile-photo">
          {photoUrl ? "Pilih foto pengganti" : "Pilih foto"}
        </label>
        <input
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          className={inputClassName}
          id="profile-photo"
          name="file"
          required
          type="file"
        />
        <p className="mt-1 text-xs text-slate-600">
          JPG, PNG, atau WebP; maksimal 2 MB.
        </p>
        <FieldError messages={uploadState?.fieldErrors?.file} />
        <ActionFeedback state={uploadState} />
        <button
          className="mt-3 rounded-md border border-slate-300 px-4 py-2 text-sm font-medium disabled:opacity-60"
          disabled={uploadPending}
          type="submit"
        >
          {uploadPending ? "Mengunggah..." : "Simpan foto"}
        </button>
      </form>
      {photoUrl && (
        <form
          action={removeAction}
          className="mt-4 border-t border-slate-200 pt-4"
          onSubmit={(event) => {
            if (!window.confirm("Hapus foto profile?")) {
              event.preventDefault();
            }
          }}
        >
          <input name="mediaType" type="hidden" value="photo" />
          <ActionFeedback state={removeState} />
          <button
            className="rounded-md border border-red-300 px-4 py-2 text-sm text-red-700 disabled:opacity-60"
            disabled={removePending}
            type="submit"
          >
            {removePending ? "Menghapus..." : "Hapus foto"}
          </button>
        </form>
      )}
    </section>
  );
}

function ProfileCvManager({ cvUrl }: { cvUrl: string | null }) {
  const [uploadState, uploadAction, uploadPending] = useActionState(
    uploadProfileCvAction,
    undefined,
  );
  const [removeState, removeAction, removePending] = useActionState(
    removeProfileMediaAction,
    undefined,
  );

  return (
    <section className="rounded-lg border p-5">
      <h2 className="text-lg font-medium">CV</h2>
      {cvUrl ? (
        <p className="mt-2 text-sm">
          <a className="text-blue-800 underline" download href={cvUrl}>
            Unduh CV saat ini
          </a>
        </p>
      ) : (
        <p className="mt-2 text-sm text-slate-600">Belum ada CV.</p>
      )}
      <form action={uploadAction} className="mt-4 max-w-xl">
        <label className="block text-sm font-medium" htmlFor="profile-cv">
          {cvUrl ? "Pilih CV pengganti" : "Pilih CV"}
        </label>
        <input
          accept=".pdf,application/pdf"
          className={inputClassName}
          id="profile-cv"
          name="file"
          required
          type="file"
        />
        <p className="mt-1 text-xs text-slate-600">PDF; maksimal 5 MB.</p>
        <FieldError messages={uploadState?.fieldErrors?.file} />
        <ActionFeedback state={uploadState} />
        <button
          className="mt-3 rounded-md border border-slate-300 px-4 py-2 text-sm font-medium disabled:opacity-60"
          disabled={uploadPending}
          type="submit"
        >
          {uploadPending ? "Mengunggah..." : "Simpan CV"}
        </button>
      </form>
      {cvUrl && (
        <form
          action={removeAction}
          className="mt-4 border-t border-slate-200 pt-4"
          onSubmit={(event) => {
            if (!window.confirm("Hapus CV profile?")) {
              event.preventDefault();
            }
          }}
        >
          <input name="mediaType" type="hidden" value="cv" />
          <ActionFeedback state={removeState} />
          <button
            className="rounded-md border border-red-300 px-4 py-2 text-sm text-red-700 disabled:opacity-60"
            disabled={removePending}
            type="submit"
          >
            {removePending ? "Menghapus..." : "Hapus CV"}
          </button>
        </form>
      )}
    </section>
  );
}

export function ProfileMediaManager({
  photoUrl,
  cvUrl,
}: {
  photoUrl: string | null;
  cvUrl: string | null;
}) {
  return (
    <section className="mt-10 space-y-6 border-t border-slate-200 pt-8">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Media profile</h2>
        <p className="mt-2 text-sm text-slate-600">
          File disimpan di UPLOAD_DIR dan diperiksa dari isi file sebelum
          disimpan.
        </p>
      </div>
      <ProfilePhotoManager photoUrl={photoUrl} />
      <ProfileCvManager cvUrl={cvUrl} />
    </section>
  );
}
