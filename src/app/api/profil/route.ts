import { db } from "@/lib/db";
import { ok, withAdmin } from "@/lib/http";

export async function GET() {
  const profile = await db.schoolProfile.findUnique({ where: { id: "singleton" } });
  return ok(profile);
}

export async function PUT(req: Request) {
  return withAdmin(async () => {
    const body = await req.json();
    const item = await db.schoolProfile.upsert({
      where: { id: "singleton" },
      update: {
        name: body.name,
        npsn: body.npsn,
        address: body.address,
        phone: body.phone,
        email: body.email,
        website: body.website,
        sejarah: body.sejarah,
        visi: body.visi,
        misi: body.misi,
        identitas: body.identitas,
        akreditasi: body.akreditasi,
        strukturImg: body.strukturImg,
        sambutan: body.sambutan,
        sambutanFoto: body.sambutanFoto,
        kepalaNama: body.kepalaNama,
        kepalaNip: body.kepalaNip,
        fasilitas: body.fasilitas,
        logo: body.logo,
        mapsEmbed: body.mapsEmbed,
        facebook: body.facebook,
        instagram: body.instagram,
        youtube: body.youtube,
        tiktok: body.tiktok,
      },
      create: {
        id: "singleton",
        name: body.name || "SD Negeri Harapan Bangsa",
        ...body,
      },
    });
    return ok(item);
  }) as any;
}
