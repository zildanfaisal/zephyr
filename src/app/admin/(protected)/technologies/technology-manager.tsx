"use client";

import { useActionState } from "react";
import {
  createTechnologyAction,
  deleteTechnologyAction,
  updateTechnologyAction,
  type TechnologyActionState,
} from "@/app/actions/technologies";
import type { TechnologyCategory } from "@/lib/validation/technology";

const technologyCategories = [
  "FRONTEND",
  "BACKEND",
  "DATABASE",
  "TOOLS",
] as const satisfies readonly TechnologyCategory[];

type TechnologyListItem = {
  id: number;
  name: string;
  category: TechnologyCategory;
  iconUrl: string | null;
  sortOrder: number;
  _count: { projects: number };
};

const categoryLabels: Record<TechnologyCategory, string> = {
  FRONTEND: "Frontend",
  BACKEND: "Backend",
  DATABASE: "Database",
  TOOLS: "Tools",
};

const inputClassName =
  "mt-1 w-full rounded-md border border-slate-500 px-3 py-2 text-sm";

function ActionFeedback({ state }: { state: TechnologyActionState | undefined }) {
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

function CategorySelect({
  id,
  defaultValue,
}: {
  id: string;
  defaultValue?: TechnologyCategory;
}) {
  return (
    <div>
      <label className="block text-sm font-medium" htmlFor={id}>
        Kategori
      </label>
      <select
        className={inputClassName}
        defaultValue={defaultValue ?? technologyCategories[0]}
        id={id}
        name="category"
        required
      >
        {technologyCategories.map((category) => (
          <option key={category} value={category}>
            {categoryLabels[category]}
          </option>
        ))}
      </select>
    </div>
  );
}

function CreateTechnologyForm() {
  const [state, formAction, pending] = useActionState(
    createTechnologyAction,
    undefined,
  );

  return (
    <form action={formAction} className="mt-6 space-y-4 rounded-lg border p-5">
      <h2 className="text-lg font-medium">Tambah teknologi</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium" htmlFor="new-name">
            Nama
          </label>
          <input
            className={inputClassName}
            id="new-name"
            maxLength={191}
            name="name"
            required
          />
          <FieldError messages={state?.fieldErrors?.name} />
        </div>
        <CategorySelect id="new-category" />
        <div>
          <label className="block text-sm font-medium" htmlFor="new-iconUrl">
            URL ikon (opsional)
          </label>
          <input
            className={inputClassName}
            id="new-iconUrl"
            maxLength={2048}
            name="iconUrl"
            placeholder="https://example.com/icon.svg"
            type="url"
          />
          <FieldError messages={state?.fieldErrors?.iconUrl} />
        </div>
        <div>
          <label className="block text-sm font-medium" htmlFor="new-sortOrder">
            Urutan
          </label>
          <input
            className={inputClassName}
            defaultValue={0}
            id="new-sortOrder"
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
        {pending ? "Menyimpan..." : "Tambah teknologi"}
      </button>
    </form>
  );
}

function TechnologyRow({ technology }: { technology: TechnologyListItem }) {
  const [updateState, updateAction, updatePending] = useActionState(
    updateTechnologyAction,
    undefined,
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteTechnologyAction,
    undefined,
  );

  return (
    <li className="rounded-lg border p-5">
      <form action={updateAction} className="space-y-4">
        <input name="id" type="hidden" value={technology.id} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              className="block text-sm font-medium"
              htmlFor={`name-${technology.id}`}
            >
              Nama
            </label>
            <input
              className={inputClassName}
              defaultValue={technology.name}
              id={`name-${technology.id}`}
              maxLength={191}
              name="name"
              required
            />
            <FieldError messages={updateState?.fieldErrors?.name} />
          </div>
          <CategorySelect
            defaultValue={technology.category}
            id={`category-${technology.id}`}
          />
          <div>
            <label
              className="block text-sm font-medium"
              htmlFor={`iconUrl-${technology.id}`}
            >
              URL ikon (opsional)
            </label>
            <input
              className={inputClassName}
              defaultValue={technology.iconUrl ?? ""}
              id={`iconUrl-${technology.id}`}
              maxLength={2048}
              name="iconUrl"
              placeholder="https://example.com/icon.svg"
              type="url"
            />
            <FieldError messages={updateState?.fieldErrors?.iconUrl} />
          </div>
          <div>
            <label
              className="block text-sm font-medium"
              htmlFor={`sortOrder-${technology.id}`}
            >
              Urutan
            </label>
            <input
              className={inputClassName}
              defaultValue={technology.sortOrder}
              id={`sortOrder-${technology.id}`}
              min={0}
              name="sortOrder"
              required
              type="number"
            />
            <FieldError messages={updateState?.fieldErrors?.sortOrder} />
          </div>
        </div>
        <p className="text-sm text-slate-600">
          Digunakan oleh {technology._count.projects} project.
        </p>
        <ActionFeedback state={updateState} />
        <button
          className="rounded-md border border-slate-500 px-4 py-2 text-sm font-medium disabled:opacity-60"
          disabled={updatePending}
          type="submit"
        >
          {updatePending ? "Menyimpan..." : "Simpan perubahan"}
        </button>
      </form>

      <form
        action={deleteAction}
        className="mt-4 border-t border-slate-200 pt-4"
        onSubmit={(event) => {
          if (
            !window.confirm(
              "Hapus teknologi ini? Relasinya dengan project juga akan dihapus.",
            )
          ) {
            event.preventDefault();
          }
        }}
      >
        <input name="id" type="hidden" value={technology.id} />
        <ActionFeedback state={deleteState} />
        {deleteState?.fieldErrors?.id?.[0] && (
          <FieldError messages={deleteState.fieldErrors.id} />
        )}
        <button
          className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-700 disabled:opacity-60"
          disabled={deletePending}
          type="submit"
        >
          {deletePending ? "Menghapus..." : "Hapus"}
        </button>
      </form>
    </li>
  );
}

export function TechnologyManager({
  technologies,
}: {
  technologies: TechnologyListItem[];
}) {
  return (
    <>
      <CreateTechnologyForm />
      <section className="mt-8">
        <h2 className="text-lg font-medium">
          Daftar teknologi ({technologies.length})
        </h2>
        {technologies.length === 0 ? (
          <p className="mt-3 text-sm text-slate-600">
            Belum ada teknologi. Tambahkan teknologi melalui formulir di atas.
          </p>
        ) : (
          <ul className="mt-4 space-y-4">
            {technologies.map((technology) => (
              <TechnologyRow key={technology.id} technology={technology} />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
