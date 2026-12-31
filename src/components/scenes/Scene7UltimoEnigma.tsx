import React, { useState } from 'react';
import { MapPin } from 'lucide-react';
import { SCENE7_RIDDLE } from '../../game/data';
import { FeedbackStrip, ParchmentPanel, SealedEnvelope } from '../HandControls';
import { audio } from '../../lib/audio';

interface Scene7UltimoEnigmaProps {
  alreadySolved?: boolean;
  penaltyDetail?: string;
  onHintUsed?: () => void;
  onSolve: () => void;
  onWrong: () => void;
  onAdvance: () => void;
}

export function Scene7UltimoEnigma({
  alreadySolved = false,
  penaltyDetail,
  onHintUsed,
  onSolve,
  onWrong,
  onAdvance,
}: Scene7UltimoEnigmaProps) {
  const [opened, setOpened] = useState(alreadySolved);
  const [selected, setSelected] = useState<string | null>(alreadySolved ? '22' : null);
  const [status, setStatus] = useState<'idle' | 'error' | 'success'>(
    alreadySolved ? 'success' : 'idle'
  );
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [shake, setShake] = useState(false);

  const handleOption = (id: string, correct: boolean) => {
    if (status === 'success') return;
    setSelected(id);
    if (correct) {
      setStatus('success');
      audio.playSuccess();
      onSolve();
    } else {
      setStatus('error');
      setShake(true);
      audio.playAlarm();
      onWrong();
      setTimeout(() => setShake(false), 500);
    }
  };

  if (!opened) {
    return (
      <SealedEnvelope
        title="Último enigma de ubicación"
        subtitle="El segundo sobre de la caja fuerte revela la dirección final del maletín en La Candelaria."
        ctaLabel="Romper sello final"
        onOpen={() => setOpened(true)}
      />
    );
  }

  return (
    <ParchmentPanel shake={shake} className="w-full max-w-2xl max-h-[72vh] overflow-y-auto parchment-scroll animate-note-appear">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[#4a3222]/25 pb-2">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#241913]" style={{ fontFamily: 'var(--font-display)' }}>
          El último enigma de ubicación
        </h2>
        <span className="text-sm font-medium text-[#6b4933]">Dirección oculta</span>
      </div>

      <p className="mt-3 text-lg sm:text-xl leading-snug text-[#2f2219]">
        «¡Has llegado muy cerca! Pero antes de conocer el paradero del maletín, debes resolver primero la siguiente pregunta: si la clave que revela su ubicación cumple la ecuación{' '}
        <span
          className="inline-block rounded border border-[#241913] bg-[#241913] px-2.5 py-0.5 font-bold text-[#f2cc73] tabular-nums"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          3x − 7 = 2x + 15
        </span>
        , ¿cuál es el número entero exacto?»
      </p>

      <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {SCENE7_RIDDLE.options.map((opt) => {
          const isPicked = selected === opt.id;
          const isRight = status === 'success' && opt.correct;
          const isWrongPick = status === 'error' && isPicked && !opt.correct;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={status === 'success'}
              onClick={() => {
                audio.playClick();
                handleOption(opt.id, opt.correct);
              }}
              className={`ink-button cursor-pointer px-4 py-4 text-center text-2xl sm:text-3xl font-bold tabular-nums ${
                isRight
                  ? 'bg-[#2f5d3a] text-[#f5efe0]'
                  : isWrongPick
                  ? 'bg-[#b26b62] text-[#fff8f5]'
                  : 'bg-[#f6eedb] hover:bg-[#e8d7b6] text-[#241913]'
              }`}
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {status === 'success' && (
        <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border-2 border-[#8d6725] bg-[#f8edd0] px-4 py-3 text-lg sm:text-xl font-bold text-[#3b2919] animate-note-appear">
          <MapPin className="w-5 h-5 text-[#9d2822] shrink-0" />
          <span>Dirección revelada: Casa número 22, La Candelaria.</span>
        </div>
      )}

      <FeedbackStrip
        status={status}
        errorText="Revisa tu cálculo"
        penaltyDetail={penaltyDetail}
        successText="¡El número 22 queda inscrito en tu libreta! Prepárate para la caminata final bajo la lluvia."
        hints={SCENE7_RIDDLE.hints}
        hintLevel={hintLevel}
        onAdvanceHint={() => {
          if (hintLevel < 2) {
            onHintUsed?.();
            setHintLevel((lvl) => (lvl === 0 ? 1 : 2));
          }
        }}
        onContinue={onAdvance}
        continueLabel="Caminar a la casa 22"
      />
    </ParchmentPanel>
  );
}
