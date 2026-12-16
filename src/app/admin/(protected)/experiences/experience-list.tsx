"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  deleteExperienceAction,
  type ExperienceActionState,
} from "@/app/actions/experiences";

type ExperienceItem = {
  id: number;
  company: string;
  positionIdn: string;
  positionEn: string;
  startDate: string;
  endDate: string | null;
  sortOrder: number;
};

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
      className={`mt-3 text-sm ${state.error ? "text-red-700" : "text-green-700"}`}
      role={state.error ? "alert" : "status"}
    >
      {state.error ?? state.success}
    </p>
  );
}

function ExperienceRow({ experience }: { experience: ExperienceItem }) {
  const [state, formAction, pending] = useActionState(
    deleteExperienceAction,
    undefined,
  );
  const period = `${experience.startDate} – ${experience.endDate ?? "Sekarang"}`;

  return (
    <li className="rounded-lg border p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-medium">{experience.positionIdn}</h2>
          <p className="mt-1 text-sm text-slate-600">
            {experience.positionEn} · {experience.company}
          </p>
          <p className="mt-1 text-sm text-slate-600">{period}</p>
          <p className="mt-1 text-xs text-slate-500">
            Urutan: {experience.sortOrder}
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            className="rounded-md border border-slate-500 px-3 py-2 text-sm"
            href={`/admin/experiences/${experience.id}/edit`}
          >
            Edit
          </Link>
          <form
            action={formAction}
            onSubmit={(event) => {
              if (
                !window.confirm(
                  `Hapus pengalaman "${experience.positionIdn}" di ${experience.company}?`,
                )
              ) {
                event.preventDefault();
              }
            }}
          >
            <input name="id" type="hidden" value={experience.id} />
            <button
              className="rounded-md border border-red-300 px-3 py-2 text-sm text-red-700 disabled:opacity-60"
              disabled={pending}
              type="submit"
            >
              {pending ? "Menghapus..." : "Hapus"}
            </button>
          </form>
        </div>
      </div>
      <ActionFeedback state={state} />
    </li>
  );
}

export function ExperienceList({
  experiences,
}: {
  experiences: ExperienceItem[];
}) {
  if (experiences.length === 0) {
    return (
      <p className="mt-6 rounded-lg border border-dashed p-6 text-sm text-slate-600">
        Belum ada pengalaman kerja.
      </p>
    );
  }

  return (
    <ul className="mt-6 space-y-4">
      {experiences.map((experience) => (
        <ExperienceRow experience={experience} key={experience.id} />
      ))}
    </ul>
  );
}
