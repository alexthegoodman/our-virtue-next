"use client";

import { useState } from "react";

interface CopyCitationButtonProps {
  text: string;
  className?: string;
}

export default function CopyCitationButton({
  text,
  className,
}: CopyCitationButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <button type="button" onClick={handleCopy} className={className}>
      {copied ? "Citation Copied" : "Copy Citation"}
    </button>
  );
}
