import { useEffect, useState } from 'react';
import Pusher from 'pusher-js';
import { request } from '../lib/request';
import { FeedSchema, PostSchema, type Post } from '../types/post';
import { mergePosts } from './mergePosts';

const key = import.meta.env.VITE_PUSHER_KEY;
const cluster = import.meta.env.VITE_PUSHER_CLUSTER;

export function usePusherDelta() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    const lifecycle = new AbortController();
    let active: AbortController | undefined;

    function snapshot() {
      active?.abort();
      const controller = new AbortController();
      active = controller;
      const signal = AbortSignal.any([lifecycle.signal, controller.signal]);
      void request('/api/v2/posts', FeedSchema, { signal }).then(({ items }) => {
        if (signal.aborted) return;
        setPosts((current) => mergePosts(current, items));
        setStatus('ready');
      }).catch(() => {
        if (!signal.aborted) setStatus('error');
      });
    }

    snapshot();
    if (!key || !cluster) return () => lifecycle.abort();
    const pusher = new Pusher(key, { cluster, forceTLS: true });
    const channel = pusher.subscribe('posts');
    channel.bind('inserted', (payload: unknown) => {
      const parsed = PostSchema.safeParse(payload);
      if (parsed.success && !lifecycle.signal.aborted) {
        setPosts((current) => mergePosts(current, [parsed.data]));
      }
    });
    // Also refresh after the initial bind to cover the interval before subscription.
    channel.bind('pusher:subscription_succeeded', snapshot);
    return () => {
      lifecycle.abort();
      channel.unbind_all();
      pusher.unsubscribe('posts');
      pusher.disconnect();
    };
  }, []);
  return { posts, setPosts, status };
}
