"use client";

import { useActionState, useRef, useState } from "react";
import {
  createProjectAction,
  updateProjectAction,
  type ProjectActionState,
} from "@/app/actions/projects";
import { slugifyProjectTitle } from "@/lib/project-slug";
import type { TechnologyCategory } from "@/lib/validation/technology";

type ProjectFormValues = {
  id?: number;
  slug: string;
  titleIdn: string;
  titleEn: string;
  summaryIdn: string;
  summaryEn: string;
  descriptionIdn: string;
  descriptionEn: string;
  roleIdn: string;
  roleEn: string;
  demoUrl: string;
  repoUrl: string;
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
  technologyIds: number[];
};

type TechnologyOption = {
  id: number;
  name: string;
  category: TechnologyCategory;
};

type ProjectFormProps = {
  mode: "create" | "edit";
  initialValues: ProjectFormValues;
  technologies: TechnologyOption[];
};

const inputClassName =
  "mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm";

function ActionFeedback({ state }: { state: ProjectActionState | undefined }) {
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

function ValidationSummary({
  fieldErrors,
}: {
  fieldErrors: ProjectActionState["fieldErrors"];
}) {
  if (!fieldErrors) {
    return null;
  }

  const messages = Object.values(fieldErrors).flatMap(
    (errors) => errors ?? [],
  );
  if (messages.length === 0) {
    return null;
  }

  return (
    <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-red-700" role="alert">
      {messages.map((message, index) => (
        <li key={`${message}-${index}`}>{message}</li>
      ))}
    </ul>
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

export function ProjectForm({
  mode,
  initialValues,
  technologies,
}: ProjectFormProps) {
  const action =
    mode === "create" ? createProjectAction : updateProjectAction;
  const [state, formAction, pending] = useActionState(action, undefined);
  const [activeLanguage, setActiveLanguage] = useState<"id" | "en">("id");
  const titleIdnRef = useRef<HTMLInputElement>(null);
  const slugRef = useRef<HTMLInputElement>(null);
  const slugEdited = useRef(false);

  function updateGeneratedSlug(title: string) {
    if (!slugEdited.current && slugRef.current) {
      slugRef.current.value = slugifyProjectTitle(title);
    }
  }

  function regenerateSlug() {
    slugEdited.current = false;
    updateGeneratedSlug(titleIdnRef.current?.value ?? "");
  }

  return (
    <form
      action={formAction}
      className="mt-6 space-y-6"
      noValidate
      onReset={() => {
        slugEdited.current = false;
      }}
    >
      {mode === "edit" && (
        <input name="id" type="hidden" value={initialValues.id} />
      )}
      <section className="rounded-lg border p-5">
        <h2 className="text-lg font-medium">Informasi project</h2>
        <div className="mt-4">
          <label className="block text-sm font-medium" htmlFor="project-slug">
            Slug
          </label>
          <div className="mt-1 flex flex-wrap gap-2">
            <input
              className={`${inputClassName} mt-0 min-w-0 flex-1`}
              defaultValue={initialValues.slug}
              id="project-slug"
              maxLength={191}
              name="slug"
              onChange={() => {
                slugEdited.current = true;
              }}
              ref={slugRef}
              required
            />
            <button
              className="rounded-md border border-slate-300 px-3 py-2 text-sm"
              onClick={regenerateSlug}
              type="button"
            >
              Buat dari judul
            </button>
          </div>
          <FieldError messages={state?.fieldErrors?.slug} />
          <p className="mt-1 text-xs text-slate-600">
            Dibuat otomatis dari judul Indonesia; Anda tetap dapat mengubahnya.
          </p>
        </div>

        <div className="mt-6 border-b border-slate-200">
          <div aria-label="Bahasa konten" className="flex gap-4" role="tablist">
            <button
              aria-selected={activeLanguage === "id"}
              className={`border-b-2 px-1 pb-2 text-sm ${activeLanguage === "id" ? "border-blue-800 font-medium" : "border-transparent text-slate-600"}`}
              id="project-tab-id"
              onClick={() => setActiveLanguage("id")}
              aria-controls="project-panel-id"
              role="tab"
              type="button"
            >
              Indonesia
            </button>
            <button
              aria-selected={activeLanguage === "en"}
              className={`border-b-2 px-1 pb-2 text-sm ${activeLanguage === "en" ? "border-blue-800 font-medium" : "border-transparent text-slate-600"}`}
              id="project-tab-en"
              onClick={() => setActiveLanguage("en")}
              aria-controls="project-panel-en"
              role="tab"
              type="button"
            >
              English
            </button>
          </div>
        </div>

        <div
          aria-labelledby="project-tab-id"
          className="mt-4 space-y-4"
          hidden={activeLanguage !== "id"}
          id="project-panel-id"
          role="tabpanel"
          tabIndex={0}
        >
          <div>
            <label className="block text-sm font-medium" htmlFor="titleIdn">
              Judul Indonesia
            </label>
            <input
              className={inputClassName}
              defaultValue={initialValues.titleIdn}
              id="titleIdn"
              maxLength={191}
              name="titleIdn"
              onChange={(event) => updateGeneratedSlug(event.currentTarget.value)}
              ref={titleIdnRef}
              required
            />
            <FieldError messages={state?.fieldErrors?.titleIdn} />
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="summaryIdn">
              Ringkasan Indonesia
            </label>
            <textarea
              className={inputClassName}
              defaultValue={initialValues.summaryIdn}
              id="summaryIdn"
              maxLength={16000}
              name="summaryIdn"
              required
              rows={3}
            />
            <FieldError messages={state?.fieldErrors?.summaryIdn} />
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
              rows={6}
            />
            <FieldError messages={state?.fieldErrors?.descriptionIdn} />
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="roleIdn">
              Peran Indonesia (opsional)
            </label>
            <input
              className={inputClassName}
              defaultValue={initialValues.roleIdn}
              id="roleIdn"
              maxLength={191}
              name="roleIdn"
            />
            <FieldError messages={state?.fieldErrors?.roleIdn} />
          </div>
        </div>

        <div
          aria-labelledby="project-tab-en"
          className="mt-4 space-y-4"
          hidden={activeLanguage !== "en"}
          id="project-panel-en"
          role="tabpanel"
          tabIndex={0}
        >
          <div>
            <label className="block text-sm font-medium" htmlFor="titleEn">
              Judul English
            </label>
            <input
              className={inputClassName}
              defaultValue={initialValues.titleEn}
              id="titleEn"
              maxLength={191}
              name="titleEn"
              required
            />
            <FieldError messages={state?.fieldErrors?.titleEn} />
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="summaryEn">
              Ringkasan English
            </label>
            <textarea
              className={inputClassName}
              defaultValue={initialValues.summaryEn}
              id="summaryEn"
              maxLength={16000}
              name="summaryEn"
              required
              rows={3}
            />
            <FieldError messages={state?.fieldErrors?.summaryEn} />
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
              rows={6}
            />
            <FieldError messages={state?.fieldErrors?.descriptionEn} />
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="roleEn">
              Peran English (opsional)
            </label>
            <input
              className={inputClassName}
              defaultValue={initialValues.roleEn}
              id="roleEn"
              maxLength={191}
              name="roleEn"
            />
            <FieldError messages={state?.fieldErrors?.roleEn} />
          </div>
        </div>
      </section>

      <section className="rounded-lg border p-5">
        <h2 className="text-lg font-medium">Link dan status</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium" htmlFor="demoUrl">
              URL demo (opsional)
            </label>
            <input
              className={inputClassName}
              defaultValue={initialValues.demoUrl}
              id="demoUrl"
              maxLength={2048}
              name="demoUrl"
              placeholder="https://example.com"
              type="url"
            />
            <FieldError messages={state?.fieldErrors?.demoUrl} />
          </div>
          <div>
            <label className="block text-sm font-medium" htmlFor="repoUrl">
              URL repository (opsional)
            </label>
            <input
              className={inputClassName}
              defaultValue={initialValues.repoUrl}
              id="repoUrl"
              maxLength={2048}
              name="repoUrl"
              placeholder="https://github.com/user/repo"
              type="url"
            />
            <FieldError messages={state?.fieldErrors?.repoUrl} />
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
        <div className="mt-4 flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-sm">
            <input
              defaultChecked={initialValues.isFeatured}
              name="isFeatured"
              type="checkbox"
            />
            Featured
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              defaultChecked={initialValues.isPublished}
              name="isPublished"
              type="checkbox"
            />
            Published
          </label>
        </div>
      </section>

      <section className="rounded-lg border p-5">
        <h2 className="text-lg font-medium">Technologies</h2>
        {technologies.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">
            Belum ada Technology. Tambahkan melalui menu Technologies terlebih
            dahulu.
          </p>
        ) : (
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {technologies.map((technology) => (
              <label
                className="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm"
                key={technology.id}
              >
                <input
                  defaultChecked={initialValues.technologyIds.includes(
                    technology.id,
                  )}
                  name="technologyIds"
                  type="checkbox"
                  value={technology.id}
                />
                <span>
                  {technology.name}
                  <span className="ml-2 text-slate-500">
                    {technology.category.toLowerCase()}
                  </span>
                </span>
              </label>
            ))}
          </div>
        )}
        <FieldError messages={state?.fieldErrors?.technologyIds} />
      </section>

      <ActionFeedback state={state} />
      <ValidationSummary fieldErrors={state?.fieldErrors} />
      <button
        className="rounded-md bg-blue-800 px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60"
        disabled={pending}
        type="submit"
      >
        {pending
          ? "Menyimpan..."
          : mode === "create"
            ? "Buat project"
            : "Simpan perubahan"}
      </button>
    </form>
  );
}
