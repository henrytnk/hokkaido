"use client";

import { useEffect, useRef, useState } from "react";

const ORIGIN = "https://www.instagram.com";

/** Instagram's own profile box: the newest posts, always up to date, with no key or password. */
export function InstagramFeed({ user }: { user: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number>();

  // Instagram tells the page how tall the box is, again whenever its width changes.
  useEffect(() => {
    const listen = (e: MessageEvent) => {
      if (e.origin !== ORIGIN || e.source !== frame.current?.contentWindow)
        return;
      try {
        const data = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        const h = Number(data?.type === "MEASURE" && data.details?.height);
        if (h > 0) setHeight(Math.min(h, 2000));
      } catch {
        // Not a size message.
      }
    };
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, []);

  return (
    <iframe
      ref={frame}
      src={`${ORIGIN}/${user}/embed/`}
      title={`Instagram @${user}`}
      loading="lazy"
      className="h-[26rem] w-full bg-white md:h-[44rem]"
      style={height ? { height } : undefined}
    />
  );
}
