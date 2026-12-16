import { requireAdmin } from "@/lib/auth-guard";
import { prisma } from "@/lib/db";
import { ProfileForm } from "./profile-form";
import { ProfileMediaManager } from "./profile-media-manager";

export default async function ProfilePage() {
  await requireAdmin();

  const profile = await prisma.profile.findUnique({ where: { id: 1 } });

  return (
    <section>
      <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
      <p className="mt-2 text-slate-600">
        Kelola informasi profil, headline, tentang, dan kontak.
      </p>
      {!profile && (
        <p className="mt-4 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
          Profile belum dibuat. Simpan informasi di bawah sebelum mengunggah
          foto atau CV.
        </p>
      )}
      <ProfileForm
        initialValues={{
          fullName: profile?.fullName ?? "",
          headlineIdn: profile?.headlineIdn ?? "",
          headlineEn: profile?.headlineEn ?? "",
          aboutIdn: profile?.aboutIdn ?? "",
          aboutEn: profile?.aboutEn ?? "",
          email: profile?.email ?? "",
          githubUrl: profile?.githubUrl ?? "",
          linkedinUrl: profile?.linkedinUrl ?? "",
          whatsapp: profile?.whatsapp ?? "",
        }}
      />
      {profile && (
        <ProfileMediaManager
          cvUrl={profile.cvUrl}
          photoUrl={profile.photoUrl}
        />
      )}
    </section>
  );
}
