import { useEffect } from "react";
import { registerBrowserTool } from "../lib/registerBrowserTool.js";

export function useEvidenceMcp(clips) {
  useEffect(() => registerBrowserTool({
    name: "searchEvidenceClips",
    description: "Search public classroom clip metadata by player.",
    inputSchema: {
      type: "object", required: ["player"], additionalProperties: false,
      properties: { player: { type: "string", minLength: 1, maxLength: 40 } },
    },
    annotations: { readOnlyHint: true },
    async execute(input) {
      const player = typeof input?.player === "string" ? input.player.trim().toLowerCase() : "";
      if (!player || player.length > 40) throw new Error("Enter a player name");
      const matches = clips.filter((clip) => clip.player.toLowerCase().includes(player))
        .map(({ _id, title, player, fps, tag }) => ({ _id, title, player, fps, tag }));
      return { content: [{ type: "text", text: JSON.stringify(matches) }] };
    },
  }), [clips]);
}
