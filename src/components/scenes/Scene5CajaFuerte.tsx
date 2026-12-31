import { useState } from 'react';
import { Delete } from 'lucide-react';
import { SCENE5_RIDDLE, pointsForAttempt } from '../../game/data';
import { FeedbackStrip, ParchmentPanel, SealedEnvelope } from '../HandControls';
import { audio } from '../../lib/audio';

interface Scene5CajaFuerteProps {
  alreadySolved?: boolean;
  savedPoints?: number;
  wrongAttempts: number;
  penaltyDetail?: string;
  onHintUsed?: () => void;
  onSolve: (points: number) => void;
  onWrong: () => void;
  onAdvance: () => void;
}

const KEYPAD_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

export function Scene5CajaFuerte({
  alreadySolved = false,
  savedPoints = 0,
  wrongAttempts,
  penaltyDetail,
  onHintUsed,
  onSolve,
  onWrong,
  onAdvance,
}: Scene5CajaFuerteProps) {
  const [opened, setOpened] = useState(alreadySolved);
  const [selected, setSelected] = useState<string | null>(alreadySolved ? '4-6' : null);
  const [keypadValue, setKeypadValue] = useState<string>(alreadySolved ? '46' : '');
  const [status, setStatus] = useState<'idle' | 'error' | 'success'>(
    alreadySolved ? 'success' : 'idle'
  );
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [shake, setShake] = useState(false);
  const [awarded, setAwarded] = useState(savedPoints);

  const succeed = () => {
    const pts = pointsForAttempt(wrongAttempts);
    setAwarded(pts);
    setSelected('4-6');
    setKeypadValue('46');
    setStatus('success');
    audio.playSafeOpen();
    onSolve(pts);
  };

  const fail = () => {
    setStatus('error');
    setShake(true);
    audio.playAlarm();
    onWrong();
    setTimeout(() => setShake(false), 500);
  };

  const handleOption = (id: string, correct: boolean) => {
    if (status === 'success') return;
    setSelected(id);
    if (correct) {
      succeed();
    } else {
      fail();
    }
  };

  const handleKeypadPress = (digit: string) => {
    if (status === 'success') return;
    audio.playKeypadClick(Number(digit));
    setKeypadValue((prev) => (prev.length >= 2 ? prev : `${prev}${digit}`));
    if (status === 'error') setStatus('idle');
  };

  const handleKeypadSubmit = () => {
    if (status === 'success' || keypadValue.length === 0) return;
    if (keypadValue === '46') {
      succeed();
    } else {
      fail();
    }
  };

  if (!opened) {
    return (
      <SealedEnvelope
        title="La caja fuerte"
        subtitle="Frente a ti reposa una pesada caja metálica cúbica con teclado numérico y un sobre junto a la manija."
        ctaLabel="Abrir Acertijo C"
        onOpen={() => setOpened(true)}
      />
    );
  }

  return (
    <ParchmentPanel shake={shake} className="w-full max-w-2xl max-h-[73vh] overflow-y-auto parchment-scroll animate-note-appear">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[#3a2e2b]/18 pb-2">
        <h2 className="text-2xl sm:text-3xl font-semibold text-[#3a2e2b]" style={{ fontFamily: 'var(--font-display)' }}>
          {SCENE5_RIDDLE.label} · Cubo y teclado
        </h2>
        <span className="text-sm font-medium text-[#7a6456]">30 / 20 / 10 pts</span>
      </div>

      {/* Cube diagram + interactive metallic safe keypad side-by-side */}
      <div className="my-3 flex flex-col sm:flex-row items-center justify-center gap-4 rounded-2xl border-2 border-[#3a2e2b]/20 bg-[#efe6d2] px-4 py-3">
        <div className="flex flex-col items-center text-center">
          <svg
            viewBox="0 0 130 108"
            className="w-24 sm:w-28 h-auto"
            aria-label="Diagrama de un cubo con volumen de 64 centímetros cúbicos"
          >
            <polygon points="44,16 104,16 104,74 44,74" fill="#ddd0b8" stroke="#3a2e2b" strokeWidth="1.5" strokeDasharray="4 3" />
            <polygon
              points="22,34 82,34 82,94 22,94"
              fill={status === 'success' ? '#dce7dd' : '#c9bda8'}
              stroke="#3a2e2b"
              strokeWidth="2.5"
            />
            <polygon points="22,34 44,16 104,16 82,34" fill="#e8dcc4" stroke="#3a2e2b" strokeWidth="2.5" />
            <polygon points="82,34 104,16 104,74 82,94" fill="#b4a68e" stroke="#3a2e2b" strokeWidth="2.5" />
            <text x="52" y="68" textAnchor="middle" fontSize="13" fontWeight="700" fill="#3a2e2b" fontFamily="IBM Plex Mono">
              64 cm³
            </text>
            <text x="52" y="106" textAnchor="middle" fontSize="11" fill="#9c6553" fontWeight="700" fontFamily="IBM Plex Mono">
              a = {status === 'success' ? '4 cm' : '?'}
            </text>
          </svg>
          <p
            className="mt-1 rounded-lg border-2 border-[#3a2e2b] bg-[#3a4759] px-3 py-1 text-base font-bold text-[#f3dfb0] tabular-nums"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            2x + 4 = 16
          </p>
        </div>

        {/* Physical metallic safe keypad */}
        <div className="rounded-2xl border-[2.5px] border-[#3a2e2b] bg-[#5e656f] p-2.5 shadow-[inset_0_2px_4px_rgba(255,255,255,0.2),0_4px_0_#3a2e2b]">
          <div
            className={`mb-2 rounded-lg border-2 border-[#3a2e2b] px-3 py-1 text-center text-lg font-bold tracking-[0.28em] tabular-nums ${
              status === 'success'
                ? 'bg-[#d8e7da] text-[#325439]'
                : 'bg-[#2c3440] text-[#efd8a0]'
            }`}
            style={{ fontFamily: 'var(--font-mono)' }}
            aria-label="Pantalla del teclado de la caja fuerte"
          >
            {keypadValue.padEnd(2, '_')}
          </div>

          <div className="grid grid-cols-3 gap-1.5 w-[156px]">
            {KEYPAD_DIGITS.map((digit) => (
              <button
                key={digit}
                type="button"
                disabled={status === 'success'}
                onClick={() => handleKeypadPress(digit)}
                className="flex h-8 cursor-pointer items-center justify-center rounded-lg border-2 border-[#3a2e2b] bg-[#dcd7ce] text-sm font-bold text-[#3a2e2b] shadow-[0_2px_0_#3a2e2b] transition-transform active:translate-y-[1px] hover:bg-[#ece7df] disabled:opacity-60"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              disabled={status === 'success'}
              aria-label="Borrar"
              onClick={() => {
                audio.playKeypadClick();
                setKeypadValue((v) => v.slice(0, -1));
              }}
              className="flex h-8 cursor-pointer items-center justify-center rounded-lg border-2 border-[#3a2e2b] bg-[#cfada6] text-[#3a2e2b] shadow-[0_2px_0_#3a2e2b] hover:bg-[#dabbb4] disabled:opacity-60"
            >
              <Delete className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={status === 'success' || keypadValue.length === 0}
              onClick={handleKeypadSubmit}
              className="flex h-8 cursor-pointer items-center justify-center rounded-lg border-2 border-[#3a2e2b] bg-[#dfc188] text-xs font-bold text-[#3a2e2b] shadow-[0_2px_0_#3a2e2b] hover:bg-[#e8cf9d] disabled:opacity-50"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              OK
            </button>
          </div>
          <p className="mt-1.5 text-center text-[11px] text-[#f1ede4]">
            Clave: arista + x
          </p>
        </div>
      </div>

      <p className="text-base sm:text-lg leading-snug text-[#3a2e2b]">
        «La caja tiene forma de cubo y su volumen es de <span className="font-bold tabular-nums" style={{ fontFamily: 'var(--font-mono)' }}>64 cm³</span>. Además, la clave del teclado es el resultado de <span className="font-bold tabular-nums" style={{ fontFamily: 'var(--font-mono)' }}>2x + 4 = 16</span>. ¿Cuánto mide la arista y cuál es <span className="font-bold italic" style={{ fontFamily: 'var(--font-mono)' }}>x</span>?»
      </p>

      {/* Multiple-choice cards remain available as well */}
      <div className="mt-3 grid grid-cols-1 gap-2">
        {SCENE5_RIDDLE.options.map((opt) => {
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
              className={`ink-button cursor-pointer px-4 py-2.5 text-left text-base sm:text-lg font-semibold ${
                isRight
                  ? 'bg-[#6b8771] text-[#faf7f0]'
                  : isWrongPick
                  ? 'bg-[#b26b62] text-[#fff8f5]'
                  : 'bg-[#f6efe0] hover:bg-[#ebe0ca] text-[#3a2e2b]'
              }`}
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <FeedbackStrip
        status={status}
        errorText="Revisa tu cálculo"
        penaltyDetail={penaltyDetail}
        successText={`¡La caja fuerte cede! Valores 4 y 6 anotados en tu libreta (+${awarded} puntos).`}
        hints={SCENE5_RIDDLE.hints}
        hintLevel={hintLevel}
        onAdvanceHint={() => {
          if (hintLevel < 2) {
            onHintUsed?.();
            setHintLevel((lvl) => (lvl === 0 ? 1 : 2));
          }
        }}
        onContinue={onAdvance}
        continueLabel="Mirar dentro de la caja"
      />
    </ParchmentPanel>
  );
}
