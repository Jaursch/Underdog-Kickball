// One-off script: asks Claude to pick a themed, unique emoji per team name and
// writes the result to lib/team-emoji-generated.json. Run manually whenever the
// team roster changes — not called at request time (see lib/team-emoji.ts).
//
// Usage: npx tsx scripts/generate-team-emojis.ts
import { writeFileSync } from "fs";
import { join } from "path";
import { z } from "zod";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { fetchStandings } from "../lib/scrape/standings";

const client = new Anthropic();

const EmojiPicks = z.object({
  picks: z.array(
    z.object({
      teamId: z.string(),
      emoji: z.string().describe("A single emoji character"),
    }),
  ),
});

async function main() {
  const teams = await fetchStandings();

  const response = await client.messages.parse({
    model: "claude-haiku-4-5",
    max_tokens: 2048,
    messages: [
      {
        role: "user",
        content:
          "Pick one fitting, fun emoji for each kickball team name below. " +
          "Prefer a pun or direct reference to the name over a generic sports emoji. " +
          "Every team must get a different emoji from every other team in the list.\n\n" +
          teams.map((t) => `${t.id}: ${t.name}`).join("\n"),
      },
    ],
    output_config: { format: zodOutputFormat(EmojiPicks) },
  });

  const picks = response.parsed_output?.picks;
  if (!picks) {
    throw new Error("Model did not return parseable output");
  }

  const emojiByTeamId: Record<string, string> = {};
  for (const { teamId, emoji } of picks) {
    emojiByTeamId[teamId] = emoji;
  }

  const usedEmoji = new Set(Object.values(emojiByTeamId));
  if (usedEmoji.size !== teams.length) {
    console.warn(`Warning: only ${usedEmoji.size} distinct emoji for ${teams.length} teams — some overlap.`);
  }

  const outPath = join(__dirname, "..", "lib", "team-emoji-generated.json");
  writeFileSync(outPath, JSON.stringify(emojiByTeamId, null, 2) + "\n");

  console.log(`Wrote ${Object.keys(emojiByTeamId).length} team emoji to ${outPath}`);
  for (const t of teams) {
    console.log(`  ${emojiByTeamId[t.id] ?? "?"} ${t.name}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
