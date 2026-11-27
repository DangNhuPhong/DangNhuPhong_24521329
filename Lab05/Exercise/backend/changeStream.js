import Pusher from "pusher";
import { Message, serializeMessage } from "./models/Message.js";
export function startChatStream() {
  const { PUSHER_APP_ID: appId, PUSHER_KEY: key, PUSHER_SECRET: secret,
    PUSHER_CLUSTER: cluster } = process.env;
  if (![appId, key, secret, cluster].every(Boolean)) return async () => {};

  const pusher = new Pusher({ appId, key, secret, cluster, useTLS: true });
  const stream = Message.watch([{ $match: { operationType: "insert" } }]);
  stream.on("change", ({ fullDocument }) => {
    const message = serializeMessage(fullDocument);
    pusher.trigger(`room-${message.roomId}`, "chat-message", message)
      .catch((error) => console.error("Broadcast failed:", error.message));
  });
  stream.on("error", (error) => console.error("Change Stream failed:", error.message));
  return () => stream.close();
}
