import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast } from '../components/Toast';

/** Copies a URL, shows "Link copied" on the button for 2 s and a polite confirmation. */
export function useCopyLink(message = 'Share link copied') {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = useCallback(
    async (url: string) => {
      try {
        await navigator.clipboard.writeText(url);
      } catch {
        // Clipboard can be blocked (insecure origin, permissions). Fall back to a hidden textarea.
        const ta = document.createElement('textarea');
        ta.value = url;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
        } finally {
          ta.remove();
        }
      }
      setCopied(true);
      toast(message);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    },
    [message, toast],
  );
  return { copied, copy };
}
