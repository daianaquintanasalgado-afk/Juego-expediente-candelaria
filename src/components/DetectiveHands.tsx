import { useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { NotebookEntry, SceneId } from '../game/types';
import { audio } from '../lib/audio';

interface DetectiveHandsProps {
  scene: SceneId;
  score: number;
  totalErrors: number;
  penaltyPoints: number;
  notes: NotebookEntry[];
  latestNoteId: string | null;
  lowTime?: boolean;
  pointer: { x: number; y: number };
}

export function DetectiveHands({
  scene,
  score,
  totalErrors,
  penaltyPoints,
  notes,
  latestNoteId,
  lowTime = false,
  pointer,
}: DetectiveHandsProps) {
  const [expanded, setExpanded] = useState(false);

  const dx = pointer.x - 0.88;
  const dy = pointer.y - 0.92;
  const angleDeg = Math.max(-58, Math.min(8, (Math.atan2(dy, dx) * 180) / Math.PI + 148));

  const handX = (pointer.x - 0.5) * 10;
  const handY = (pointer.y - 0.5) * 7;

  return (
    <>
      {/* Expanded cozy notebook modal */}
      {expanded && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#283241]/55 p-4 backdrop-blur-[3px]"
          onClick={() => setExpanded(false)}
        >
          <div
            className="paper-surface ink-border relative w-full max-w-lg p-6 text-[#3a2e2b] animate-note-appear"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b-2 border-[#3a2e2b]/15 pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#a46b58]" />
                <h3 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                  Libreta del Detective
                </h3>
              </div>
              <button
                type="button"
                aria-label="Cerrar libreta"
                onClick={() => {
                  audio.playClick();
                  setExpanded(false);
                }}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-[#3a2e2b] bg-[#f4ebda] hover:bg-[#e9dcc4]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-1.5 border-b border-dashed border-[#3a2e2b]/20 pb-3 text-lg">
              <div className="flex items-center justify-between">
                <span>Puntaje acumulado</span>
                <span
                  className="font-bold text-[#9a6351] tabular-nums"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {score} / 100
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Errores acumulados</span>
                <span
                  className="font-bold text-[#9d5049] tabular-nums"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {totalErrors} / 4
                  {penaltyPoints > 0 ? ` (−${penaltyPoints} pts)` : ''}
                </span>
              </div>
            </div>

            <div className="mt-4 max-h-64 space-y-2.5 overflow-y-auto pr-1 parchment-scroll">
              {notes.length === 0 ? (
                <p className="italic text-[#7a6456]">
                  Aún no has registrado pistas. Abre la carpeta y los sobres para anotar códigos y cifras.
                </p>
              ) : (
                notes.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-baseline justify-between gap-3 border-b border-dashed border-[#3a2e2b]/18 pb-1.5 text-lg"
                  >
                    <span className="text-[#6d584b]">{entry.label}:</span>
                    <span className="font-bold text-[#3a2e2b] tabular-nums">
                      {entry.value}
                      {typeof entry.points === 'number' && entry.points > 0 ? (
                        <span className="ml-2 text-sm text-[#54755d]">+{entry.points} pts</span>
                      ) : null}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* First-person LEFT HAND: Soft Cozy Open Notebook */}
      <div
        className="no-print fixed -bottom-2 -left-2 z-30 transition-transform duration-150 ease-out sm:bottom-0 sm:left-2"
        style={{ transform: `translate3d(${handX * -0.6}px, ${handY * -0.4}px, 0)` }}
      >
        <button
          type="button"
          onClick={() => {
            audio.playPaper();
            setExpanded(true);
          }}
          title="Ampliar libreta de apuntes"
          className="group relative flex cursor-pointer items-end text-left focus-visible:rounded-2xl"
        >
          <div className="relative w-[178px] sm:w-[238px] lg:w-[266px] -rotate-2 transition-transform duration-200 group-hover:rotate-0 group-hover:-translate-y-1.5">
            {/* Soft taupe-brown leather cover */}
            <div className="rounded-t-2xl border-[2.5px] border-[#3a2e2b] bg-[#8f715d] p-1.5 pb-4 shadow-[0_6px_18px_rgba(40,46,58,0.28)]">
              <div className="grid grid-cols-2 gap-[2px] rounded-xl bg-[#3a2e2b] p-[1.5px] overflow-hidden">
                {/* Left page: Score + Errors */}
                <div className="bg-[#fcf8ef] px-2 py-1.5 sm:px-2.5 sm:py-2 min-h-[82px] sm:min-h-[104px] flex flex-col justify-between">
                  <div>
                    <p
                      className="text-[11px] sm:text-xs font-semibold leading-none text-[#a46b58] border-b border-[#3a2e2b]/15 pb-1"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Libreta
                    </p>
                    <p className="mt-1 text-[10px] sm:text-xs text-[#6d584b] leading-tight">
                      Escena {scene} / 8
                    </p>
                  </div>
                  <div className="mt-1 space-y-0.5">
                    <div className="flex items-baseline justify-between gap-1">
                      <span className="text-[10px] sm:text-[11px] text-[#6d584b] leading-none">Puntaje</span>
                      <span
                        className={`text-[10px] sm:text-[11px] font-bold leading-none tabular-nums ${
                          totalErrors >= 3 ? 'text-[#9d5049]' : 'text-[#7a6456]'
                        }`}
                        style={{ fontFamily: 'var(--font-mono)' }}
                      >
                        Err {totalErrors}/4
                      </span>
                    </div>
                    <p
                      className="text-lg sm:text-2xl font-bold leading-tight text-[#3a2e2b] tabular-nums"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {score}
                      <span className="text-[11px] sm:text-xs font-medium text-[#7a6456]">/100</span>
                    </p>
                  </div>
                </div>

                {/* Right page: Clues */}
                <div className="bg-[#f6efe0] px-2 py-1.5 sm:px-2.5 sm:py-2 min-h-[82px] sm:min-h-[104px] overflow-hidden">
                  <p
                    className="text-[11px] sm:text-xs font-semibold leading-none text-[#4f5d73] border-b border-[#3a2e2b]/15 pb-1"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Claves
                  </p>
                  <div className="mt-1 space-y-0.5 text-[10px] sm:text-[11px] leading-tight text-[#3a2e2b]">
                    {notes.length === 0 ? (
                      <p className="italic text-[#857164]">Sin anotar…</p>
                    ) : (
                      notes.slice(-4).map((entry) => (
                        <p
                          key={entry.id}
                          className={`truncate font-semibold tabular-nums ${
                            entry.id === latestNoteId ? 'animate-ink-write text-[#9c6553]' : ''
                          }`}
                        >
                          · {entry.value}
                        </p>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Soft cozy illustrated hand & trench coat cuff */}
            <svg
              viewBox="0 0 180 42"
              className="pointer-events-none absolute -bottom-2 left-2 w-[92%] h-auto"
              aria-hidden="true"
            >
              <path
                d="M12 42 C10 24, 24 12, 48 16 C56 17, 64 21, 66 28 L66 42 Z"
                fill="#f0d3c2"
                stroke="#3a2e2b"
                strokeWidth="2.5"
              />
              <path
                d="M68 42 C72 28, 86 24, 108 26 C118 27, 126 32, 130 42 Z"
                fill="#e8c8b6"
                stroke="#3a2e2b"
                strokeWidth="2.5"
              />
              {/* Warm muted trench-coat sleeve */}
              <path d="M0 32 L176 32 L176 42 L0 42 Z" fill="#9c7a62" stroke="#3a2e2b" strokeWidth="2.5" />
            </svg>
          </div>
        </button>
      </div>

      {/* First-person RIGHT HAND: Soft Cozy Brass Flashlight */}
      <div
        className="no-print pointer-events-none fixed -bottom-3 -right-4 z-30 transition-transform duration-150 ease-out sm:-bottom-1 sm:right-0"
        style={{ transform: `translate3d(${handX * 0.7}px, ${handY * -0.4}px, 0)` }}
        aria-hidden="true"
      >
        <div
          className={`relative origin-[72%_82%] transition-transform duration-100 ease-out w-[150px] sm:w-[215px] lg:w-[240px] ${
            lowTime ? 'animate-beam-flicker' : ''
          }`}
          style={{ transform: `rotate(${angleDeg}deg)` }}
        >
          <div
            className="absolute right-[58%] top-[18%] h-24 w-44 -translate-y-1/2 rotate-[12deg] rounded-full blur-xl opacity-38"
            style={{
              background:
                'radial-gradient(ellipse at right center, rgba(244,225,172,0.72) 0%, rgba(223,189,124,0.12) 60%, transparent 100%)',
            }}
          />

          <svg viewBox="0 0 220 120" className="w-full h-auto drop-shadow-[0_6px_14px_rgba(40,46,58,0.3)]">
            <g transform="rotate(14 115 62)">
              <path
                d="M36 32 L68 40 L68 74 L36 82 Z"
                fill="#d8b67b"
                stroke="#3a2e2b"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <ellipse cx="36" cy="57" rx="8" ry="25" fill="#f7e8bd" stroke="#3a2e2b" strokeWidth="3" />
              <ellipse cx="36" cy="57" rx="4" ry="15" fill="#fffdf2" opacity="0.92" />
              <rect x="68" y="43" width="98" height="28" rx="6" fill="#635750" stroke="#3a2e2b" strokeWidth="3" />
              <rect x="74" y="43" width="9" height="28" fill="#dfc089" stroke="#3a2e2b" strokeWidth="2" />
              <rect x="148" y="43" width="12" height="28" fill="#dfc089" stroke="#3a2e2b" strokeWidth="2" />
              <rect x="96" y="38" width="18" height="7" rx="3" fill="#b57a67" stroke="#3a2e2b" strokeWidth="2" />
            </g>

            {/* Soft cozy hand & trench-coat cuff */}
            <path
              d="M114 48 C108 42, 98 44, 96 54 C94 64, 102 74, 114 78 L118 118 L188 118 C192 94, 180 68, 158 58 Z"
              fill="#f0d3c2"
              stroke="#3a2e2b"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path d="M104 54 C112 52, 120 58, 120 66" fill="none" stroke="#b38974" strokeWidth="2" />
            <path d="M103 63 C112 62, 122 68, 122 76" fill="none" stroke="#b38974" strokeWidth="2" />
            <path d="M106 72 C114 72, 124 77, 124 84" fill="none" stroke="#b38974" strokeWidth="2" />
            <path d="M120 96 L216 90 L220 120 L114 120 Z" fill="#9c7a62" stroke="#3a2e2b" strokeWidth="3" />
          </svg>
        </div>
      </div>
    </>
  );
}
