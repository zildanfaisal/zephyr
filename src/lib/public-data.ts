import "server-only";

import { cache } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/db";

export const getPublicHomeData = cache(async () => {
  await connection();

  const [profile, projects, experiences, technologies] = await Promise.all([
    prisma.profile.findUnique({ where: { id: 1 } }),
    prisma.project.findMany({
      where: { isPublished: true },
      orderBy: [
        { isFeatured: "desc" },
        { sortOrder: "asc" },
        { createdAt: "desc" },
        { id: "desc" },
      ],
      select: {
        id: true,
        slug: true,
        titleIdn: true,
        titleEn: true,
        summaryIdn: true,
        summaryEn: true,
        thumbnailUrl: true,
        isFeatured: true,
        technologies: {
          select: {
            technology: { select: { id: true, name: true } },
          },
        },
      },
    }),
    prisma.experience.findMany({
      orderBy: [{ sortOrder: "asc" }, { startDate: "desc" }, { id: "desc" }],
      select: {
        id: true,
        company: true,
        positionIdn: true,
        positionEn: true,
        descriptionIdn: true,
        descriptionEn: true,
        startDate: true,
        endDate: true,
      },
    }),
    prisma.technology.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        category: true,
      },
    }),
  ]);

  return { profile, projects, experiences, technologies };
});

export const getPublicProfile = cache(async () => {
  await connection();
  return prisma.profile.findUnique({ where: { id: 1 } });
});

export const getPublishedProject = cache(async (slug: string) => {
  await connection();

  return prisma.project.findFirst({
    where: { slug, isPublished: true },
    include: {
      images: {
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      },
      technologies: {
        include: {
          technology: {
            select: { id: true, name: true, sortOrder: true },
          },
        },
      },
    },
  });
});
