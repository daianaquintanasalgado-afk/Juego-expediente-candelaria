import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { SCENE6_RIDDLE, normalizeSpanishWord, pointsForAttempt } from '../../game/data';
import { FeedbackStrip, InkButton, ParchmentPanel, SealedEnvelope } from '../HandControls';
import { audio } from '../../lib/audio';

interface Scene6PrimerSobreProps {
  alreadySolved?: boolean;
  savedPoints?: number;
  wrongAttempts: number;
  penaltyDetail?: string;
  onHintUsed?: () => void;
  onSolve: (points: number) => void;
  onWrong: () => void;
  onAdvance: () => void;
}

export function Scene6PrimerSobre({
  alreadySolved = false,
  savedPoints = 0,
  wrongAttempts,
  penaltyDetail,
  onHintUsed,
  onSolve,
  onWrong,
  onAdvance,
}: Scene6PrimerSobreProps) {
  const [stage, setStage] = useState<'compartment' | 'riddle'>(
    alreadySolved ? 'riddle' : 'compartment'
  );
  const [values, setValues] = useState<string[]>(
    alreadySolved ? ['monomio', 'coeficiente', 'variable', 'razón'] : ['', '', '', '']
  );
  const [activeSlot, setActiveSlot] = useState<number>(0);
  const [status, setStatus] = useState<'idle' | 'error' | 'success'>(
    alreadySolved ? 'success' : 'idle'
  );
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [shake, setShake] = useState(false);
  const [awarded, setAwarded] = useState(savedPoints);

  const setSlot = (idx: number, val: string) => {
    if (status === 'success') return;
    setValues((prev) => {
      const next = [...prev];
      next[idx] = val;
      return next;
    });
    if (status === 'error') setStatus('idle');
  };

  const handleBankWord = (word: string) => {
    if (status === 'success') return;
    audio.playClick();
    // Place in active empty slot or currently selected slot
    const target = values[activeSlot] === '' ? activeSlot : values.findIndex((v) => v.trim() === '');
    const idx = target === -1 ? activeSlot : target;
    setSlot(idx, word);
    const nextEmpty = values.findIndex((v, i) => i !== idx && v.trim() === '');
    if (nextEmpty !== -1) setActiveSlot(nextEmpty);
  };

  const verify = () => {
    const allMatch = SCENE6_RIDDLE.blanks.every(
      (blank, i) => normalizeSpanishWord(values[i]) === normalizeSpanishWord(blank.answer)
    );
    if (allMatch) {
      const pts = pointsForAttempt(wrongAttempts);
      setAwarded(pts);
      setStatus('success');
      audio.playSuccess();
      onSolve(pts);
    } else {
      setStatus('error');
      setShake(true);
      audio.playAlarm();
      onWrong();
      setTimeout(() => setShake(false), 500);
    }
  };

  if (stage === 'compartment') {
    return (
      <div className="w-full max-w-3xl animate-note-appear">
        <div className="mb-3 text-center">
          <h2
            className="text-2xl sm:text-3xl font-bold text-[#f4e8ce] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Interior de la caja fuerte
          </h2>
          <p className="text-lg text-[#e7d3ab] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
            Dentro del compartimento metálico descansan dos sobres sellados.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SealedEnvelope
            title="Primer sobre"
            subtitle="Contiene la nota sobre el lenguaje algebraico y las proporciones del caso."
            ctaLabel="Abrir primer sobre"
            onOpen={() => setStage('riddle')}
          />
          <SealedEnvelope
            title="Segundo sobre"
            subtitle="Guarda la ubicación final del maletín."
            locked
            lockedText="Completa el primer sobre para romper este sello."
            onOpen={() => {}}
          />
        </div>
      </div>
    );
  }

  return (
    <ParchmentPanel shake={shake} className="w-full max-w-2xl max-h-[72vh] overflow-y-auto parchment-scroll animate-note-appear">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[#4a3222]/25 pb-2">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#241913]" style={{ fontFamily: 'var(--font-display)' }}>
          {SCENE6_RIDDLE.label} · Lenguaje algebraico
        </h2>
        <span className="text-sm font-medium text-[#6b4933]">30 / 20 / 10 pts</span>
      </div>

      <p className="mt-2 text-base text-[#6b4933]">
        Pulsa una palabra del banco o escríbela directamente en cada espacio en blanco:
      </p>

      {/* Fill-in-the-blank prose */}
      <div className="mt-3 rounded-xl border border-[#4a3222]/30 bg-[#f8f0dc] p-4 text-lg sm:text-xl leading-[2.3] text-[#241913]">
        «La nota del sospechoso es un{' '}
        <BlankInput
          value={values[0]}
          active={activeSlot === 0}
          locked={status === 'success'}
          placeholder="1."
          onFocus={() => setActiveSlot(0)}
          onChange={(v) => setSlot(0, v)}
        />
        , ya que tenía un solo término algebraico. El número que multiplica a la letra se llama{' '}
        <BlankInput
          value={values[1]}
          active={activeSlot === 1}
          locked={status === 'success'}
          placeholder="2."
          onFocus={() => setActiveSlot(1)}
          onChange={(v) => setSlot(1, v)}
        />{' '}
        y la letra cuyo valor desconocemos es la{' '}
        <BlankInput
          value={values[2]}
          active={activeSlot === 2}
          locked={status === 'success'}
          placeholder="3."
          onFocus={() => setActiveSlot(2)}
          onChange={(v) => setSlot(2, v)}
        />
        . Al comparar las dos pistas del caso mediante un cociente, pudimos establecer una{' '}
        <BlankInput
          value={values[3]}
          active={activeSlot === 3}
          locked={status === 'success'}
          placeholder="4."
          onFocus={() => setActiveSlot(3)}
          onChange={(v) => setSlot(3, v)}
        />{' '}
        exacta.»
      </div>

      {/* Clickable word bank */}
      {status !== 'success' && (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          {SCENE6_RIDDLE.wordBank.map((word) => {
            const used = values.some((v) => normalizeSpanishWord(v) === normalizeSpanishWord(word));
            return (
              <button
                key={word}
                type="button"
                onClick={() => handleBankWord(word)}
                className={`news-tile cursor-pointer rounded-md px-3.5 py-1.5 text-base font-bold text-[#241913] ${
                  used ? 'opacity-45' : ''
                }`}
              >
                {word}
              </button>
            );
          })}
        </div>
      )}

      {status !== 'success' && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <InkButton
            variant="secondary"
            size="sm"
            tiltAlt
            onClick={() => {
              setValues(['', '', '', '']);
              setActiveSlot(0);
              setStatus('idle');
            }}
          >
            <RotateCcw className="w-4 h-4" />
            Limpiar
          </InkButton>
          <InkButton
            variant="primary"
            size="md"
            disabled={values.some((v) => v.trim() === '')}
            onClick={verify}
          >
            Comprobar nota
          </InkButton>
        </div>
      )}

      <FeedbackStrip
        status={status}
        errorText="Revisa tu cálculo"
        penaltyDetail={penaltyDetail}
        successText={`¡Nota confirmada! Registrado en tu libreta (+${awarded} puntos). El segundo sobre ya puede abrirse.`}
        hints={SCENE6_RIDDLE.hints}
        hintLevel={hintLevel}
        onAdvanceHint={() => {
          if (hintLevel < 2) {
            onHintUsed?.();
            setHintLevel((lvl) => (lvl === 0 ? 1 : 2));
          }
        }}
        onContinue={onAdvance}
        continueLabel="Abrir el segundo sobre"
      />
    </ParchmentPanel>
  );
}

interface BlankInputProps {
  value: string;
  active: boolean;
  locked: boolean;
  placeholder: string;
  onFocus: () => void;
  onChange: (value: string) => void;
}

function BlankInput({ value, active, locked, placeholder, onFocus, onChange }: BlankInputProps) {
  return (
    <input
      type="text"
      value={value}
      disabled={locked}
      placeholder={placeholder}
      aria-label={`Espacio en blanco ${placeholder}`}
      onFocus={onFocus}
      onChange={(e) => onChange(e.target.value)}
      className={`inline-block w-32 sm:w-36 rounded-md border-b-[3px] px-2 py-0.5 text-center text-lg font-bold transition-colors ${
        locked
          ? 'border-[#2f5d3a] bg-[#e2efe4] text-[#1f4428]'
          : active
          ? 'border-[#b2553a] bg-[#fffaf0] text-[#241913]'
          : 'border-[#4a3222] bg-[#efe1c2] text-[#241913]'
      }`}
    />
  );
}
