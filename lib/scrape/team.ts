import * as cheerio from "cheerio";
import { BASE_URL, fetchHtmlCached } from "./constants";

function normalizeImageUrl(src: string): string {
  return src.startsWith("//") ? `https:${src}` : src;
}

export async function fetchTeamPhoto(teamId: string, slug: string): Promise<string | null> {
  const html = await fetchHtmlCached(`${BASE_URL}/team/${teamId}/${slug}`);
  const $ = cheerio.load(html);
  // Prefer the full-resolution image (linked around the thumbnail) over the small "_std" src.
  const fullRes = $("#teamPicWrapper a").attr("href");
  const src = fullRes || $("#teamPic").attr("src");
  return src ? normalizeImageUrl(src) : null;
}
