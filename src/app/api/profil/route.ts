import { getById, upsert } from "@/lib/firestore";
import { ok, withAdmin } from "@/lib/http";

const COLL = "school_profile";

export async function GET() {
  let profile = await getById(COLL, "singleton");
  return ok(profile);
}

export async function PUT(req: Request) {
  return withAdmin(async () => {
    const body = await req.json();
    const item = await upsert(COLL, "singleton", {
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
    });
    return ok(item);
  }) as any;
}
