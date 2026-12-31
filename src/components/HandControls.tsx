import React from 'react';
import { HelpCircle, AlertTriangle, CheckCircle2, ArrowRight, Mail } from 'lucide-react';
import { audio } from '../lib/audio';

interface InkButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'gold' | 'subtle';
  size?: 'sm' | 'md' | 'lg';
  tiltAlt?: boolean;
}

export function InkButton({
  variant = 'primary',
  size = 'md',
  tiltAlt = false,
  className = '',
  onClick,
  children,
  ...rest
}: InkButtonProps) {
  const variantClasses = {
    primary: 'bg-[#b57a67] hover:bg-[#a36a58] text-[#fffcf7]',
    secondary: 'bg-[#f6efe0] hover:bg-[#ece1cb] text-[#3a2e2b]',
    gold: 'bg-[#dfc188] hover:bg-[#d2b174] text-[#3a2e2b]',
    subtle: 'bg-[#515f73] hover:bg-[#445063] text-[#faf6ec]',
  }[variant];

  const sizeClasses = {
    sm: 'px-4 py-2 text-base min-h-[40px]',
    md: 'px-5 py-2.5 text-lg min-h-[44px]',
    lg: 'px-7 py-3 text-xl min-h-[48px]',
  }[size];

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    audio.playClick();
    onClick?.(e);
  };

  return (
    <button
      onClick={handleClick}
      className={`ink-button ${tiltAlt ? 'ink-button-alt' : ''} inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses} ${sizeClasses} ${className}`}
      style={{ fontFamily: 'var(--font-display)' }}
      {...rest}
    >
      {children}
    </button>
  );
}

interface ParchmentPanelProps {
  children: React.ReactNode;
  className?: string;
  shake?: boolean;
}

export function ParchmentPanel({ children, className = '', shake = false }: ParchmentPanelProps) {
  return (
    <div
      className={`paper-surface ink-border relative p-5 sm:p-7 text-[#3a2e2b] ${shake ? 'animate-ink-shake' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

interface SealedEnvelopeProps {
  title: string;
  subtitle: string;
  ctaLabel?: string;
  onOpen: () => void;
  locked?: boolean;
  lockedText?: string;
}

export function SealedEnvelope({
  title,
  subtitle,
  ctaLabel = 'Abrir sobre',
  onOpen,
  locked = false,
  lockedText = 'Resuelve el primer sobre para romper este sello',
}: SealedEnvelopeProps) {
  return (
    <div className="paper-surface ink-border relative mx-auto max-w-md p-6 sm:p-7 text-center animate-note-appear">
      <div className="relative mx-auto mb-4 w-full max-w-[265px]">
        <svg viewBox="0 0 280 155" className="w-full h-auto drop-shadow-sm" aria-hidden="true">
          <rect
            x="10"
            y="14"
            width="260"
            height="130"
            rx="16"
            fill={locked ? '#dcd4c8' : '#f1e4ca'}
            stroke="#3a2e2b"
            strokeWidth="3"
          />
          <path
            d="M16 138 L140 76 L264 138"
            fill="none"
            stroke="#3a2e2b"
            strokeWidth="2.2"
            strokeOpacity="0.35"
          />
          <path
            d="M14 20 L140 94 L266 20 Z"
            fill={locked ? '#cbc1b2' : '#e6d3b1'}
            stroke="#3a2e2b"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle
            cx="140"
            cy="92"
            r="22"
            fill={locked ? '#91877d' : '#b26b62'}
            stroke="#3a2e2b"
            strokeWidth="2.5"
          />
          <circle cx="140" cy="92" r="15" fill="none" stroke="#f3e2b8" strokeWidth="1.4" strokeOpacity="0.7" />
          <text
            x="140"
            y="98"
            textAnchor="middle"
            fill="#fff8ec"
            fontSize="16"
            fontWeight="700"
            fontFamily="Fredoka, sans-serif"
          >
            {locked ? '?' : 'L'}
          </text>
        </svg>
      </div>

      <h3 className="text-2xl font-semibold text-[#3a2e2b]" style={{ fontFamily: 'var(--font-display)' }}>
        {title}
      </h3>
      <p className="mt-2 text-lg leading-snug text-[#6d584b]">
        {locked ? lockedText : subtitle}
      </p>

      <div className="mt-5">
        <InkButton
          variant={locked ? 'secondary' : 'primary'}
          disabled={locked}
          onClick={() => {
            audio.playPaper();
            onOpen();
          }}
        >
          <Mail className="w-5 h-5" />
          {ctaLabel}
        </InkButton>
      </div>
    </div>
  );
}

interface FeedbackStripProps {
  status: 'idle' | 'error' | 'success';
  errorText?: string;
  penaltyDetail?: string;
  successText?: string;
  hints: [string, string];
  hintLevel: 0 | 1 | 2;
  onAdvanceHint: () => void;
  onContinue?: () => void;
  continueLabel?: string;
}

export function FeedbackStrip({
  status,
  errorText = 'Revisa tu cálculo',
  penaltyDetail,
  successText,
  hints,
  hintLevel,
  onAdvanceHint,
  onContinue,
  continueLabel = 'Continuar',
}: FeedbackStripProps) {
  const hintBtnLabel =
    hintLevel === 0 ? 'Pista' : hintLevel === 1 ? 'Ver pista 2 (guía directa)' : 'Pistas mostradas';

  return (
    <div className="mt-4 space-y-3">
      {status === 'error' && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#a45c54] bg-[#f4e4e0] px-4 py-2.5 text-[#783f39] animate-note-appear"
        >
          <div className="flex items-center gap-2 text-lg font-bold">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>{errorText}</span>
          </div>
          <span className="text-sm font-bold tabular-nums" style={{ fontFamily: 'var(--font-mono)' }}>
            {penaltyDetail ?? '¡Alarma activada!'}
          </span>
        </div>
      )}

      {status === 'success' && successText && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl border-2 border-[#6b8771] bg-[#e6efe7] px-4 py-2.5 text-lg font-bold text-[#38523e] animate-note-appear"
        >
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successText}</span>
        </div>
      )}

      {hintLevel >= 1 && (
        <div className="rounded-2xl border-2 border-dashed border-[#b5945b] bg-[#f5ecd4] px-4 py-2.5 text-base leading-relaxed text-[#4f3d2f] animate-note-appear">
          <span className="font-bold text-[#8a6a35]">Pista 1 (conceptual, sin penalización): </span>
          {hints[0]}
        </div>
      )}

      {hintLevel >= 2 && (
        <div className="rounded-2xl border-2 border-[#b5945b] bg-[#efe1bc] px-4 py-2.5 text-base leading-relaxed text-[#3e2f23] animate-note-appear">
          <span className="font-bold text-[#755723]">Pista 2 (guía directa, sin penalización): </span>
          {hints[1]}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        {status !== 'success' ? (
          <InkButton
            variant="secondary"
            size="sm"
            tiltAlt
            disabled={hintLevel >= 2}
            onClick={onAdvanceHint}
          >
            <HelpCircle className="w-4 h-4" />
            {hintBtnLabel}
          </InkButton>
        ) : (
          <div />
        )}

        {status === 'success' && onContinue && (
          <InkButton variant="gold" size="md" onClick={onContinue}>
            {continueLabel}
            <ArrowRight className="w-5 h-5" />
          </InkButton>
        )}
      </div>
    </div>
  );
}
