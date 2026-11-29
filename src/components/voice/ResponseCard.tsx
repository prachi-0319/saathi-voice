'use client';
// src/components/voice/ResponseCard.tsx
// Shows the spoken response as large text

interface ResponseCardProps {
  text: string;
  isError?: boolean;
  transcript?: string;
}

export function ResponseCard({ text, isError, transcript }: ResponseCardProps) {
  if (!text && !transcript) return null;

  return (
    <div className={`card mt-6 p-6 shadow-md border-2 ${isError ? 'border-red-300 bg-red-50' : 'border-saathi-primary/40 bg-saathi-warm'}`}>
      {transcript && (
        <div className="mb-4 pb-4 border-b border-saathi-border/60">
          <p className="text-saathi-muted text-[22px] font-medium">You said:</p>
          <p className="text-saathi-text text-[24px] font-bold mt-1">"{transcript}"</p>
        </div>
      )}
      {text && (
        <div>
          <p className="text-saathi-muted text-[22px] font-medium mb-1">साथी / Saathi:</p>
          <p className={`text-[26px] font-bold leading-relaxed ${isError ? 'text-red-700' : 'text-saathi-text'}`}>
            {text}
          </p>
        </div>
      )}
    </div>
  );
}
