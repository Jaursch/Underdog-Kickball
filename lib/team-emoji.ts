import type { Team } from "./types";
import generatedEmoji from "./team-emoji-generated.json";

// AI-picked emoji per team id, produced by scripts/generate-team-emojis.ts.
// Re-run that script (offline) whenever the team roster changes; this file is
// just the committed output, not something fetched or generated at request time.
const GENERATED_EMOJI: Record<string, string> = generatedEmoji;

// Checked against team name first (case-insensitive substring); first match wins.
// Only used for a team the generated file doesn't cover yet. New/renamed teams
// that don't match anything either fall back to a hash-based pick below.
const KEYWORD_EMOJI: { pattern: RegExp; emoji: string }[] = [
  { pattern: /kicknado/i, emoji: "🌪️" },
  { pattern: /spicy/i, emoji: "🌶️" },
  { pattern: /sin-?derella/i, emoji: "👠" },
  { pattern: /walk-?on wonders/i, emoji: "☄️" },
  { pattern: /cats!?/i, emoji: "🐱" },
  { pattern: /basic pitches/i, emoji: "🙄" },
  { pattern: /snap crackle/i, emoji: "🍿" },
  { pattern: /big kick energy/i, emoji: "🔥" },
  { pattern: /draggin ball-?z/i, emoji: "🐉" },
  { pattern: /new kicks on the block/i, emoji: "👟" },
  { pattern: /irritable ball movement/i, emoji: "😤" },
  { pattern: /sally o['’]?malleys/i, emoji: "☘️" },
];

// Used only as a fallback for team names that don't match any keyword above.
const FALLBACK_POOL = [
  "⚽",
  "🥎",
  "🏆",
  "🎉",
  "🚀",
  "⭐",
  "🦄",
  "🐸",
  "🦖",
  "🎯",
  "🐝",
  "🌈",
  "🍉",
  "🐧",
  "🦩",
  "🥳",
];

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

// Assigns every team a distinct emoji: the AI-generated pick first, then a
// keyword match, then a deterministic hash-based pick from the fallback pool
// (probing forward on collision so no two teams in the same league collide).
export function assignTeamEmojis(teams: Team[]): Map<string, string> {
  const assigned = new Map<string, string>();
  const used = new Set<string>();
  const needsFallback: Team[] = [];

  for (const team of teams) {
    const generated = GENERATED_EMOJI[team.id];
    const match = generated ? { emoji: generated } : KEYWORD_EMOJI.find(({ pattern }) => pattern.test(team.name));
    if (match) {
      assigned.set(team.id, match.emoji);
      used.add(match.emoji);
    } else {
      needsFallback.push(team);
    }
  }

  for (const team of needsFallback) {
    const start = hashString(team.id) % FALLBACK_POOL.length;
    let emoji = FALLBACK_POOL[start];
    for (let offset = 0; used.has(emoji) && offset < FALLBACK_POOL.length; offset++) {
      emoji = FALLBACK_POOL[(start + offset) % FALLBACK_POOL.length];
    }
    assigned.set(team.id, emoji);
    used.add(emoji);
  }

  return assigned;
}
