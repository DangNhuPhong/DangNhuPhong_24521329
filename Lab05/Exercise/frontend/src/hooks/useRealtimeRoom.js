import { useEffect } from "react";
import Pusher from "pusher-js";

export function useRealtimeRoom(roomId, dispatch) {
  useEffect(() => {
    const { VITE_PUSHER_KEY: key, VITE_PUSHER_CLUSTER: cluster } = import.meta.env;
    if (!roomId || !key || !cluster) return;
    const client = new Pusher(key, { cluster, forceTLS: true });
    const name = `room-${roomId}`;
    const channel = client.subscribe(name);
    const receive = (message) => dispatch({ type: "merge", messages: [message] });
    channel.bind("chat-message", receive);
    return () => {
      channel.unbind("chat-message", receive);
      client.unsubscribe(name);
      client.disconnect();
    };
  }, [roomId, dispatch]);
}
