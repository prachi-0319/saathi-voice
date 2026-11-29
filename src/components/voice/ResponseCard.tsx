'use client';
// src/components/voice/ResponseCard.tsx
// Shows the spoken response and transcript as clean, high-contrast, large text

interface ResponseCardProps {
  text: string;
  isError?: boolean;
  transcript?: string;
  noKey?: boolean;
}

export function ResponseCard({ text, isError, transcript, noKey }: ResponseCardProps) {
  if (!text && !transcript) return null;

  return (
    <div
      className={`
        w-full rounded-3xl p-4 sm:p-5 transition-all my-3 shadow-gentle
        ${isError
          ? 'bg-saathi-dangerSoft border border-saathi-danger/20 text-saathi-danger'
          : noKey
          ? 'bg-saathi-warm border border-saathi-warmDark text-saathi-text'
          : 'bg-saathi-primarySoft border border-saathi-primary/20 text-saathi-text'
        }
      `}
    >
      {transcript && (
        <div className="mb-3 pb-3 border-b border-amber-900/10">
          <p className="text-saathi-muted text-base font-semibold">आपने कहा / You said:</p>
          <p className="text-saathi-text text-xl font-bold mt-0.5">"{transcript}"</p>
        </div>
      )}

      {text && (
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">🌸</span>
            <p className="text-saathi-muted text-base font-semibold">साथी / Saathi:</p>
          </div>
          <p className={`text-xl font-bold leading-relaxed ${isError ? 'text-red-700' : 'text-saathi-text'}`}>
            {text}
          </p>
        </div>
      )}
    </div>
  );
}
