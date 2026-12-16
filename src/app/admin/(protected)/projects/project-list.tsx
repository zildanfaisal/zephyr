"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  deleteProjectAction,
  type ProjectActionState,
} from "@/app/actions/projects";

type ProjectListItem = {
  id: number;
  slug: string;
  titleIdn: string;
  titleEn: string;
  isFeatured: boolean;
  isPublished: boolean;
  sortOrder: number;
  _count: { images: number; technologies: number };
};

function ActionFeedback({ state }: { state: ProjectActionState | undefined }) {
  if (!state?.error && !state?.success) {
    return null;
  }

  return (
    <p
      aria-live="polite"
      className={`mt-2 text-sm ${state.error ? "text-red-700" : "text-green-700"}`}
      role={state.error ? "alert" : "status"}
    >
      {state.error ?? state.success}
    </p>
  );
}

function ProjectRow({ project }: { project: ProjectListItem }) {
  const [state, formAction, pending] = useActionState(
    deleteProjectAction,
    undefined,
  );

  return (
    <li className="rounded-lg border p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-medium">{project.titleIdn}</h2>
          <p className="mt-1 text-sm text-slate-600">{project.titleEn}</p>
          <p className="mt-2 font-mono text-sm text-slate-600">
            /{project.slug}
          </p>
          <p className="mt-2 text-sm text-slate-600">
            {project.isPublished ? "Published" : "Draft"}
            {project.isFeatured ? " · Featured" : ""}
            {` · Urutan ${project.sortOrder}`}
            {` · ${project._count.technologies} teknologi`}
            {` · ${project._count.images} gambar`}
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            className="rounded-md border border-slate-500 px-3 py-2 text-sm"
            href={`/admin/projects/${project.id}/edit`}
          >
            Edit
          </Link>
          <form
            action={formAction}
            onSubmit={(event) => {
              if (
                !window.confirm(
                  `Hapus project "${project.titleIdn}"? Tindakan ini tidak dapat dibatalkan.`,
                )
              ) {
                event.preventDefault();
              }
            }}
          >
            <input name="id" type="hidden" value={project.id} />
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

export function ProjectList({ projects }: { projects: ProjectListItem[] }) {
  if (projects.length === 0) {
    return (
      <p className="mt-6 rounded-lg border border-dashed p-6 text-sm text-slate-600">
        Belum ada project.
      </p>
    );
  }

  return (
    <ul className="mt-6 space-y-4">
      {projects.map((project) => (
        <ProjectRow key={project.id} project={project} />
      ))}
    </ul>
  );
}
