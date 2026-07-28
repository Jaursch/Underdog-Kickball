export const LEAGUE_ID = "99964";
export const BASE_URL = "https://www.underdogportland.com";
export const STANDINGS_URL = `${BASE_URL}/league/${LEAGUE_ID}/standings`;
export const SCHEDULE_URL = `${BASE_URL}/league/${LEAGUE_ID}/schedule`;
export const MY_TEAM_ID = "1004292"; // The Walk-On Wonders

const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

export async function fetchHtml(url: string): Promise<string> {
  const res = await fetch(url, {
    cache: "no-store",
    headers: { "User-Agent": USER_AGENT },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: ${res.status} ${res.statusText}`);
  }
  return res.text();
}
