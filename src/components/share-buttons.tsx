"use client";

import { Check, Linkedin, Share2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

interface ShareButtonsProps {
  title: string;
}

function buildXUrl(title: string, url: string): string {
  const text = encodeURIComponent(title);
  const encodedUrl = encodeURIComponent(url);
  return `https://x.com/intent/tweet?text=${text}&url=${encodedUrl}`;
}

/** Logo do X: o lucide-react só tem o pássaro antigo do Twitter. */
function XLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
    </svg>
  );
}

function buildLinkedInUrl(url: string): string {
  return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
}

/** Botões de compartilhamento: genérico (Web Share/clipboard), X e LinkedIn. */
export function ShareButtons({ title }: ShareButtonsProps) {
  const t = useTranslations("global");
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    setCanShare(typeof navigator !== "undefined" && "share" in navigator);
  }, []);

  function getUrl() {
    if (typeof window === "undefined") return "";
    return window.location.href;
  }

  async function handleGenericShare() {
    if (typeof window === "undefined") return;
    const url = getUrl();

    if (canShare) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* fallback */
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  function handleX() {
    window.open(buildXUrl(title, getUrl()), "_blank", "noopener,noreferrer");
  }

  function handleLinkedIn() {
    window.open(buildLinkedInUrl(getUrl()), "_blank", "noopener,noreferrer");
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={handleGenericShare}
        className="gap-1.5 rounded-full text-xs"
        aria-label={t("shareAriaLabel")}
      >
        {copied ? (
          <>
            <Check className="h-3 w-3 text-primary" />
            {t("linkCopied")}
          </>
        ) : (
          <>
            <Share2 className="h-3 w-3" />
            {t("share")}
          </>
        )}
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleX}
        className="gap-1.5 rounded-full text-xs"
        aria-label={t("shareXAriaLabel")}
      >
        <XLogo className="h-3 w-3" />
        {t("shareX")}
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleLinkedIn}
        className="gap-1.5 rounded-full text-xs"
        aria-label={t("shareLinkedIn")}
      >
        <Linkedin className="h-3 w-3" />
        {t("shareLinkedIn")}
      </Button>
    </div>
  );
}
