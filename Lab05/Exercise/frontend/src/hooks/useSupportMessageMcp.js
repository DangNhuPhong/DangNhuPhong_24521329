import { useEffect } from "react";
import { auth } from "../lib/firebase.js";
import { request } from "../lib/api.js";
import { registerBrowserTool } from "../lib/registerBrowserTool.js";

export function useSupportMessageMcp(roomId) {
  useEffect(() => {
    const lifecycle = new AbortController();
    let busy = false;
    const unregister = registerBrowserTool({
      name: "sendSupportMessage",
      description: "Post a classroom message after explicit user confirmation.",
      inputSchema: {
        type: "object", required: ["roomId", "message"], additionalProperties: false,
        properties: { roomId: { type: "string", enum: [roomId] },
          message: { type: "string", minLength: 1, maxLength: 500 } },
      },
      annotations: { readOnlyHint: false },
      async execute(input, client) {
        const user = auth?.currentUser;
        const text = typeof input?.message === "string" ? input.message.trim() : "";
        if (!user || input?.roomId !== roomId || !text || text.length > 500) {
          throw new Error("Sign in and enter a valid room and message");
        }
        if (!client?.requestUserInteraction || busy || lifecycle.signal.aborted) {
          throw new Error("Confirmation unavailable");
        }
        busy = true;
        try {
          const approved = await client.requestUserInteraction(() =>
            window.confirm(`Send to ${roomId}?\n\n${text}`));
          if (approved !== true || auth.currentUser !== user || lifecycle.signal.aborted) {
            throw new Error("Message canceled");
          }
          const token = await user.getIdToken();
          if (auth.currentUser !== user || lifecycle.signal.aborted) throw new Error("Chat session changed");
          const saved = await request(`/api/v2/chat/rooms/${roomId}/messages`, {
            method: "POST", signal: lifecycle.signal,
            headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
            body: JSON.stringify({ text }),
          });
          return { content: [{ type: "text", text: `Message saved: ${saved._id}` }] };
        } finally {
          busy = false;
        }
      },
    });
    return () => { lifecycle.abort(); unregister(); };
  }, [roomId]);
}
