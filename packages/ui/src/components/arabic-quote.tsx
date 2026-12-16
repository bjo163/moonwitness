import React from "react"
import { cn } from "@workspace/ui/lib/utils"

export interface ArabicQuoteProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The Arabic text. */
  arabic: string
  /** The translation shown beneath the Arabic. */
  translation: string
  /** The citation, for example "Qur'an 3:198". */
  reference: string
  /** Render as a full-width banner instead of an inline block. */
  banner?: boolean
}

/**
 * The quotation block that appears in the section header and the status strip.
 *
 * The Arabic keeps its own direction and line height so the diacritics stay
 * readable, while the translation carries the sentence case of the interface.
 */
export function ArabicQuote({
  arabic,
  translation,
  reference,
  banner,
  className,
  ...props
}: ArabicQuoteProps) {
  return (
    <figure
      className={cn(
        "text-center",
        banner ? "w-full px-6 py-6" : "space-y-2",
        className
      )}
      {...props}
    >
      <p
        lang="ar"
        dir="rtl"
        className="font-arabic text-lg leading-[2.3] text-primary"
      >
        {arabic}
      </p>
      <figcaption className="space-y-1">
        <p className="text-xs leading-relaxed text-muted-foreground">
          &quot;{translation}&quot;
        </p>
        <p className="font-mono text-[0.625rem] tracking-[0.12em] text-muted-foreground/70 uppercase">
          {reference}
        </p>
      </figcaption>
    </figure>
  )
}
