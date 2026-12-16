"use client";

import { useActionState, useState } from "react";
import {
  updateProfileAction,
  type ProfileActionState,
} from "@/app/actions/profile";

export type ProfileFormValues = {
  fullName: string;
  headlineIdn: string;
  headlineEn: string;
  aboutIdn: string;
  aboutEn: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  whatsapp: string;
};

const inputClassName =
  "mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm";

function ActionFeedback({ state }: { state: ProfileActionState | undefined }) {
  if (!state?.error && !state?.success) {
    return null;
  }

  return (
    <p
      aria-live="polite"
      className={`mt-4 text-sm ${state.error ? "text-red-700" : "text-green-700"}`}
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

export function ProfileForm({
  initialValues,
}: {
  initialValues: ProfileFormValues;
}) {
  const [state, formAction, pending] = useActionState(
    updateProfileAction,
    undefined,
  );
  const [activeLanguage, setActiveLanguage] = useState<"id" | "en">("id");

  return (
    <form action={formAction} className="mt-6 space-y-6" noValidate>
      <section className="rounded-lg border p-5">
        <h2 className="text-lg font-medium">Informasi dasar</h2>
        <div className="mt-4">
          <label className="block text-sm font-medium" htmlFor="fullName">
            Nama lengkap
          </label>
          <input
            className={inputClassName}
            defaultValue={initialValues.fullName}
            id="fullName"
            maxLength={191}
            name="fullName"
            required
          />
          <FieldError messages={state?.fieldErrors?.fullName} />
        </div>

        <div className="mt-6 border-b border-slate-200">
          <div aria-label="Bahasa konten" className="flex gap-4" role="tablist">
            <button
              aria-controls="profile-panel-id"
              aria-selected={activeLanguage === "id"}
              className={`border-b-2 px-1 pb-2 text-sm ${activeLanguage === "id" ? "border-blue-800 font-medium" : "border-transparent text-slate-600"}`}
              id="profile-tab-id"
              onClick={() => setActiveLanguage("id")}
              role="tab"
              type="button"
            >
              Indonesia
            </button>
            <button
              aria-controls="profile-panel-en"
              aria-selected={activeLanguage === "en"}
              className={`border-b-2 px-1 pb-2 text-sm ${activeLanguage === "en" ? "border-blue-800 font-medium" : "border-transparent text-slate-600"}`}
              id="profile-tab-en"
              onClick={() => setActiveLanguage("en")}
              role="tab"
              type="button"
            >
              English
            </button>
          </div>
        </div>

        <div
          aria-labelledby="profile-tab-id"
          className="mt-4 space-y-4"
          hidden={activeLanguage !== "id"}
          id="profile-panel-id"
          role="tabpanel"
          tabIndex={0}
        >
          <div>
            <label className="block text-sm font-medium" htmlFor="headlineIdn">
              Headline Indonesia
            </label>
            <input
              className={inputClassName}
              defaultValue={initialValues.headlineIdn}
              id="headlineIdn"
              maxLength={191}
              name="headlineIdn"
              required
            />
            <FieldError messages={state?.fieldErrors?.headlineIdn} />
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="aboutIdn">
              Tentang Indonesia
            </label>
            <textarea
              className={inputClassName}
              defaultValue={initialValues.aboutIdn}
              id="aboutIdn"
              maxLength={16000}
              name="aboutIdn"
              required
              rows={7}
            />
            <FieldError messages={state?.fieldErrors?.aboutIdn} />
          </div>
        </div>

        <div
          aria-labelledby="profile-tab-en"
          className="mt-4 space-y-4"
          hidden={activeLanguage !== "en"}
          id="profile-panel-en"
          role="tabpanel"
          tabIndex={0}
        >
          <div>
            <label className="block text-sm font-medium" htmlFor="headlineEn">
              Headline English
            </label>
            <input
              className={inputClassName}
              defaultValue={initialValues.headlineEn}
              id="headlineEn"
              maxLength={191}
              name="headlineEn"
              required
            />
            <FieldError messages={state?.fieldErrors?.headlineEn} />
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="aboutEn">
              About English
            </label>
            <textarea
              className={inputClassName}
              defaultValue={initialValues.aboutEn}
              id="aboutEn"
              maxLength={16000}
              name="aboutEn"
              required
              rows={7}
            />
            <FieldError messages={state?.fieldErrors?.aboutEn} />
          </div>
        </div>
      </section>

      <section className="rounded-lg border p-5">
        <h2 className="text-lg font-medium">Kontak</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium" htmlFor="email">
              Email
            </label>
            <input
              autoComplete="email"
              className={inputClassName}
              defaultValue={initialValues.email}
              id="email"
              maxLength={254}
              name="email"
              required
              type="email"
            />
            <FieldError messages={state?.fieldErrors?.email} />
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="whatsapp">
              WhatsApp (opsional)
            </label>
            <input
              className={inputClassName}
              defaultValue={initialValues.whatsapp}
              id="whatsapp"
              maxLength={64}
              name="whatsapp"
              type="tel"
            />
            <FieldError messages={state?.fieldErrors?.whatsapp} />
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="githubUrl">
              URL GitHub (opsional)
            </label>
            <input
              className={inputClassName}
              defaultValue={initialValues.githubUrl}
              id="githubUrl"
              maxLength={2048}
              name="githubUrl"
              placeholder="https://github.com/username"
              type="url"
            />
            <FieldError messages={state?.fieldErrors?.githubUrl} />
          </div>
          <div>
            <label
              className="block text-sm font-medium"
              htmlFor="linkedinUrl"
            >
              URL LinkedIn (opsional)
            </label>
            <input
              className={inputClassName}
              defaultValue={initialValues.linkedinUrl}
              id="linkedinUrl"
              maxLength={2048}
              name="linkedinUrl"
              placeholder="https://www.linkedin.com/in/username"
              type="url"
            />
            <FieldError messages={state?.fieldErrors?.linkedinUrl} />
          </div>
        </div>
      </section>

      <ActionFeedback state={state} />
      <button
        className="rounded-md bg-blue-800 px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {pending ? "Menyimpan..." : "Simpan profile"}
      </button>
    </form>
  );
}
