'use client';

import { useLayoutEffect, useRef } from 'react';

/**
 * Keep the message list pinned to the latest exchange.
 * Runs on mount (reopen / remount), when the user submits (`scrollNonce`),
 * and when `messageCount` changes (new bubble in the DOM).
 * Streaming token updates do not change count, so reading history mid-reply stays put.
 */
export const useScrollOnSubmit = (
  scrollNonce: number,
  messageCount: number,
) => {
  const listRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (messageCount === 0) {
      return;
    }
    const element = listRef.current;
    if (!element) {
      return;
    }
    element.scrollTop = element.scrollHeight;
  }, [scrollNonce, messageCount]);

  return listRef;
};
