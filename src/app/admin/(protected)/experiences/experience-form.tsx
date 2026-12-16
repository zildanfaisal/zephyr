"use client";

import { useActionState, useState } from "react";
import {
  createExperienceAction,
  updateExperienceAction,
  type ExperienceActionState,
} from "@/app/actions/experiences";

type ExperienceFormValues = {
  id?: number;
  company: string;
  positionIdn: string;
  positionEn: string;
  descriptionIdn: string;
  descriptionEn: string;
  startDate: string;
  endDate: string;
  sortOrder: number;
};

const inputClassName =
  "mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm";

function ActionFeedback({
  state,
}: {
  state: ExperienceActionState | undefined;
}) {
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

export function ExperienceForm({
  mode,
  initialValues,
}: {
  mode: "create" | "edit";
  initialValues: ExperienceFormValues;
}) {
  const action =
    mode === "create" ? createExperienceAction : updateExperienceAction;
  const [state, formAction, pending] = useActionState(action, undefined);
  const [activeLanguage, setActiveLanguage] = useState<"id" | "en">("id");

  return (
    <form action={formAction} className="mt-6 space-y-6" noValidate>
      {mode === "edit" && (
        <input name="id" type="hidden" value={initialValues.id} />
      )}
      <section className="rounded-lg border p-5">
        <div>
          <label className="block text-sm font-medium" htmlFor="company">
            Perusahaan
          </label>
          <input
            className={inputClassName}
            defaultValue={initialValues.company}
            id="company"
            maxLength={191}
            name="company"
            required
          />
          <FieldError messages={state?.fieldErrors?.company} />
        </div>

        <div className="mt-6 border-b border-slate-200">
          <div aria-label="Bahasa konten" className="flex gap-4" role="tablist">
            <button
              aria-controls="experience-panel-id"
              aria-selected={activeLanguage === "id"}
              className={`border-b-2 px-1 pb-2 text-sm ${activeLanguage === "id" ? "border-blue-800 font-medium" : "border-transparent text-slate-600"}`}
              id="experience-tab-id"
              onClick={() => setActiveLanguage("id")}
              role="tab"
              type="button"
            >
              Indonesia
            </button>
            <button
              aria-controls="experience-panel-en"
              aria-selected={activeLanguage === "en"}
              className={`border-b-2 px-1 pb-2 text-sm ${activeLanguage === "en" ? "border-blue-800 font-medium" : "border-transparent text-slate-600"}`}
              id="experience-tab-en"
              onClick={() => setActiveLanguage("en")}
              role="tab"
              type="button"
            >
              English
            </button>
          </div>
        </div>

        <div
          aria-labelledby="experience-tab-id"
          className="mt-4 space-y-4"
          hidden={activeLanguage !== "id"}
          id="experience-panel-id"
          role="tabpanel"
          tabIndex={0}
        >
          <div>
            <label
              className="block text-sm font-medium"
              htmlFor="positionIdn"
            >
              Posisi Indonesia
            </label>
            <input
              className={inputClassName}
              defaultValue={initialValues.positionIdn}
              id="positionIdn"
              maxLength={191}
              name="positionIdn"
              required
            />
            <FieldError messages={state?.fieldErrors?.positionIdn} />
          </div>
          <div>
            <label
              className="block text-sm font-medium"
              htmlFor="descriptionIdn"
            >
              Deskripsi Indonesia
            </label>
            <textarea
              className={inputClassName}
              defaultValue={initialValues.descriptionIdn}
              id="descriptionIdn"
              maxLength={16000}
              name="descriptionIdn"
              required
              rows={5}
            />
            <FieldError messages={state?.fieldErrors?.descriptionIdn} />
          </div>
        </div>

        <div
          aria-labelledby="experience-tab-en"
          className="mt-4 space-y-4"
          hidden={activeLanguage !== "en"}
          id="experience-panel-en"
          role="tabpanel"
          tabIndex={0}
        >
          <div>
            <label className="block text-sm font-medium" htmlFor="positionEn">
              Posisi English
            </label>
            <input
              className={inputClassName}
              defaultValue={initialValues.positionEn}
              id="positionEn"
              maxLength={191}
              name="positionEn"
              required
            />
            <FieldError messages={state?.fieldErrors?.positionEn} />
          </div>
          <div>
            <label
              className="block text-sm font-medium"
              htmlFor="descriptionEn"
            >
              Deskripsi English
            </label>
            <textarea
              className={inputClassName}
              defaultValue={initialValues.descriptionEn}
              id="descriptionEn"
              maxLength={16000}
              name="descriptionEn"
              required
              rows={5}
            />
            <FieldError messages={state?.fieldErrors?.descriptionEn} />
          </div>
        </div>
      </section>

      <section className="rounded-lg border p-5">
        <h2 className="text-lg font-medium">Periode dan urutan</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-medium" htmlFor="startDate">
              Tanggal mulai
            </label>
            <input
              className={inputClassName}
              defaultValue={initialValues.startDate}
              id="startDate"
              name="startDate"
              required
              type="date"
            />
            <FieldError messages={state?.fieldErrors?.startDate} />
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="endDate">
              Tanggal selesai (kosong = sekarang)
            </label>
            <input
              className={inputClassName}
              defaultValue={initialValues.endDate}
              id="endDate"
              name="endDate"
              type="date"
            />
            <FieldError messages={state?.fieldErrors?.endDate} />
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="sortOrder">
              Urutan
            </label>
            <input
              className={inputClassName}
              defaultValue={initialValues.sortOrder}
              id="sortOrder"
              min={0}
              name="sortOrder"
              required
              type="number"
            />
            <FieldError messages={state?.fieldErrors?.sortOrder} />
          </div>
        </div>
      </section>

      <ActionFeedback state={state} />
      <button
        className="rounded-md bg-blue-800 px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {pending
          ? "Menyimpan..."
          : mode === "create"
            ? "Tambah pengalaman"
            : "Simpan perubahan"}
      </button>
    </form>
  );
}
