import { useState } from 'react';
import { ArrowRight, Mail, MessageSquare } from 'lucide-react';
import { SCENE3_DIALOGUE } from '../../game/data';
import { InkButton, ParchmentPanel } from '../HandControls';
import { audio } from '../../lib/audio';

interface Scene3BarProps {
  alreadySolved?: boolean;
  playerName: string;
  onAdvance: () => void;
}

export function Scene3Bar({ alreadySolved = false, playerName, onAdvance }: Scene3BarProps) {
  const [step, setStep] = useState(alreadySolved ? SCENE3_DIALOGUE.length - 1 : 0);
  const visibleLines = SCENE3_DIALOGUE.slice(0, step + 1);
  const isFinished = step >= SCENE3_DIALOGUE.length - 1;

  return (
    <ParchmentPanel className="w-full max-w-2xl max-h-[70vh] overflow-y-auto parchment-scroll animate-note-appear">
      <div className="flex items-center justify-between border-b-2 border-[#4a3222]/25 pb-2">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-[#8c3d27]" />
          <h2 className="text-2xl sm:text-3xl font-bold text-[#241913]" style={{ fontFamily: 'var(--font-display)' }}>
            El bar clandestino · Dirección 25 32
          </h2>
        </div>
        <span className="text-sm text-[#6b4933] tabular-nums">
          {step + 1} / {SCENE3_DIALOGUE.length}
        </span>
      </div>

      <p className="mt-2 text-base text-[#6b4933]">
        Al llegar a la dirección 25 32 entras a un bar antiguo y tranquilo. Junto a una taza de café humeante aguarda tu compañero.
      </p>

      <div className="mt-3.5 space-y-3">
        {visibleLines.map((line, i) => {
          const isPlayer = line.side === 'player';
          return (
            <div
              key={i}
              className={`rounded-xl border-2 px-4 py-3 animate-note-appear ${
                isPlayer
                  ? 'ml-0 sm:ml-6 border-[#20314e] bg-[#e9eff6] text-[#18253b]'
                  : 'mr-0 sm:mr-6 border-[#4a3222] bg-[#f8edd4] text-[#241913]'
              }`}
            >
              <p
                className={`text-sm font-bold ${isPlayer ? 'text-[#20314e]' : 'text-[#8c3d27]'}`}
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {isPlayer && playerName.trim() ? `${playerName.trim()} (Agente novato)` : line.speaker}
              </p>
              <p className="mt-0.5 text-lg sm:text-xl leading-snug">{line.text}</p>
            </div>
          );
        })}
      </div>

      {/* Partner slides sealed map envelope onto the table */}
      {isFinished && (
        <div className="mt-4 flex items-center gap-3 rounded-xl border-2 border-dashed border-[#8d6725] bg-[#f6ebd0] px-4 py-3 text-[#3b2919] animate-note-appear">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#241913] bg-[#a45c54] text-[#f7e6c4]">
            <Mail className="w-5 h-5" />
          </div>
          <p className="text-base sm:text-lg leading-snug">
            Tu compañero desliza sobre la mesa un <strong>sobre sellado con el mapa de la bodega</strong>. Pulsa Continuar para inclinaros sobre él.
          </p>
        </div>
      )}

      <div className="mt-4 flex justify-end">
        {!isFinished ? (
          <InkButton
            variant="secondary"
            size="md"
            onClick={() => {
              audio.playPaper();
              setStep((s) => Math.min(SCENE3_DIALOGUE.length - 1, s + 1));
            }}
          >
            Siguiente
            <ArrowRight className="w-4 h-4" />
          </InkButton>
        ) : (
          <InkButton variant="gold" size="md" onClick={onAdvance}>
            Continuar al mapa
            <ArrowRight className="w-5 h-5" />
          </InkButton>
        )}
      </div>
    </ParchmentPanel>
  );
}
