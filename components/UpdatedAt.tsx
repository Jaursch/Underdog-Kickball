"use client";

import { useEffect, useState } from "react";

export default function UpdatedAt({ isoTime }: { isoTime: string }) {
  const [formatted, setFormatted] = useState<string | null>(null);

  useEffect(() => {
    setFormatted(
      new Date(isoTime).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }),
    );
  }, [isoTime]);

  return (
    <p className="mt-1 text-sm text-[var(--muted)]">
      Updated {formatted ?? "…"}
    </p>
  );
}
