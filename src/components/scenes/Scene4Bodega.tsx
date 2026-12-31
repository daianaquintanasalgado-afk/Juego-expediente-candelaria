import React, { useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { SCENE4_RIDDLE, pointsForAttempt } from '../../game/data';
import { FeedbackStrip, ParchmentPanel, SealedEnvelope } from '../HandControls';
import { audio } from '../../lib/audio';

interface Scene4BodegaProps {
  alreadySolved?: boolean;
  savedPoints?: number;
  wrongAttempts: number;
  penaltyDetail?: string;
  onHintUsed?: () => void;
  onSolve: (points: number) => void;
  onWrong: () => void;
  onAdvance: () => void;
}

export function Scene4Bodega({
  alreadySolved = false,
  savedPoints = 0,
  wrongAttempts,
  penaltyDetail,
  onHintUsed,
  onSolve,
  onWrong,
  onAdvance,
}: Scene4BodegaProps) {
  const [opened, setOpened] = useState(alreadySolved);
  const [selected, setSelected] = useState<string | null>(alreadySolved ? '1500' : null);
  const [status, setStatus] = useState<'idle' | 'error' | 'success'>(
    alreadySolved ? 'success' : 'idle'
  );
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2>(0);
  const [shake, setShake] = useState(false);
  const [awarded, setAwarded] = useState<number>(savedPoints);

  // Interactive magnifying glass ("Lupa") state over the map
  const mapRef = useRef<HTMLDivElement | null>(null);
  const [lensPos, setLensPos] = useState({ x: 24, y: 50 }); // percent
  const [lensDragging, setLensDragging] = useState(false);
  const [distanceFound, setDistanceFound] = useState(alreadySolved);

  const updateLens = (clientX: number, clientY: number) => {
    const rect = mapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.max(8, Math.min(92, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(18, Math.min(82, ((clientY - rect.top) / rect.height) * 100));
    setLensPos({ x, y });

    // Hidden "1,5 km" note sits around (54%, 44%) on the warehouse map
    const dist = Math.hypot(x - 54, y - 44);
    if (!distanceFound && dist < 17) {
      setDistanceFound(true);
      audio.playMagnifierFind();
    }
  };

  const handleOptionClick = (optionId: string, correct: boolean) => {
    if (status === 'success') return;
    setSelected(optionId);
    if (correct) {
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

  if (!opened) {
    return (
      <SealedEnvelope
        title="Sobre sellado con el mapa"
        subtitle="El sobre que deslizó tu compañero contiene el mapa a tinta de la bodega y el Acertijo B."
        ctaLabel="Abrir Acertijo B"
        onOpen={() => setOpened(true)}
      />
    );
  }

  return (
    <ParchmentPanel shake={shake} className="w-full max-w-2xl max-h-[73vh] overflow-y-auto parchment-scroll animate-note-appear">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[#3a2e2b]/18 pb-2">
        <h2 className="text-2xl sm:text-3xl font-semibold text-[#3a2e2b]" style={{ fontFamily: 'var(--font-display)' }}>
          {SCENE4_RIDDLE.label} · Escala y medidas
        </h2>
        <span className="text-sm font-medium text-[#7a6456]">30 / 20 / 10 pts</span>
      </div>

      {/* Interactive draggable magnifying glass over the warehouse floor-plan map */}
      <div className="mt-3">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-sm text-[#6d584b]">
          <span className="flex items-center gap-1.5 font-semibold">
            <Search className="w-4 h-4 text-[#a46b58]" />
            {distanceFound
              ? '¡Anotación oculta revelada: 1,5 km!'
              : 'Arrastra o desliza la lupa sobre la línea punteada del mapa para hallar la distancia'}
          </span>
          {!distanceFound && (
            <button
              type="button"
              onClick={() => {
                setLensPos({ x: 54, y: 44 });
                setDistanceFound(true);
                audio.playMagnifierFind();
              }}
              className="cursor-pointer underline text-[#9a6351] hover:text-[#3a2e2b]"
            >
              Centrar lupa
            </button>
          )}
        </div>

        <div
          ref={mapRef}
          onPointerDown={(e) => {
            setLensDragging(true);
            updateLens(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (lensDragging || e.pointerType === 'mouse') updateLens(e.clientX, e.clientY);
          }}
          onPointerUp={() => setLensDragging(false)}
          onPointerLeave={() => setLensDragging(false)}
          className="relative h-28 sm:h-32 w-full cursor-crosshair overflow-hidden rounded-2xl border-2 border-[#3a2e2b] bg-[#ede2cb] select-none touch-none"
        >
          {/* Drawn floor-plan ink lines */}
          <svg viewBox="0 0 460 110" className="h-full w-full" aria-label="Mapa interactivo de la bodega">
            <defs>
              <pattern id="mapGrid" width="22" height="22" patternUnits="userSpaceOnUse">
                <path d="M 22 0 L 0 0 0 22" fill="none" stroke="#857164" strokeWidth="0.6" strokeOpacity="0.28" />
              </pattern>
            </defs>
            <rect width="460" height="110" fill="url(#mapGrid)" />
            {/* Warehouse rooms */}
            <rect x="24" y="18" width="108" height="72" rx="4" fill="none" stroke="#3a2e2b" strokeWidth="2" strokeOpacity="0.55" />
            <rect x="330" y="18" width="106" height="72" rx="4" fill="none" stroke="#3a2e2b" strokeWidth="2" strokeOpacity="0.55" />
            {/* Dotted route */}
            <line x1="78" y1="54" x2="383" y2="54" stroke="#a45c54" strokeWidth="3" strokeDasharray="8 6" />
            <circle cx="78" cy="54" r="9" fill="#515f73" stroke="#3a2e2b" strokeWidth="2" />
            <text x="78" y="81" textAnchor="middle" fontSize="12" fontWeight="700" fill="#3a2e2b" fontFamily="Fredoka, sans-serif">
              Entrada
            </text>
            <rect x="369" y="40" width="28" height="28" rx="4" fill="#8f715d" stroke="#3a2e2b" strokeWidth="2" />
            <circle cx="383" cy="54" r="4" fill="#e9d0a0" />
            <text x="383" y="83" textAnchor="middle" fontSize="12" fontWeight="700" fill="#3a2e2b" fontFamily="Fredoka, sans-serif">
              Caja fuerte
            </text>
            <text x="248" y="96" textAnchor="middle" fontSize="11" fill="#6d584b" fontFamily="IBM Plex Mono">
              Escala 1:1000
            </text>

            {/* Hidden micro-annotation revealed under the lens or once discovered */}
            <text
              x="248"
              y="45"
              textAnchor="middle"
              fontSize="16"
              fontWeight="700"
              fill="#a45c54"
              fontFamily="IBM Plex Mono"
              opacity={distanceFound ? 1 : 0.14}
              className="transition-opacity duration-300"
            >
              1,5 km reales
            </text>
          </svg>

          {/* Draggable circular brass magnifying glass lens */}
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex h-16 w-16 items-center justify-center rounded-full border-[4px] border-[#3a2e2b] bg-[#fffdf4]/25 shadow-[0_0_0_3px_#dfc188,0_6px_14px_rgba(40,46,58,0.3)] backdrop-brightness-110 transition-transform duration-75"
            style={{ left: `${lensPos.x}%`, top: `${lensPos.y}%` }}
          >
            {Math.hypot(lensPos.x - 54, lensPos.y - 44) < 18 && (
              <span
                className="rounded bg-[#fffcf4]/90 px-1.5 py-0.5 text-[11px] font-bold text-[#9d5049] shadow-sm"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                1,5 km
              </span>
            )}
          </div>
        </div>
      </div>

      <p className="mt-3 text-lg sm:text-xl leading-snug text-[#3a2e2b]">
        «{SCENE4_RIDDLE.prompt}»
      </p>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        {SCENE4_RIDDLE.options.map((opt) => {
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
                handleOptionClick(opt.id, opt.correct);
              }}
              className={`ink-button cursor-pointer px-4 py-3.5 text-center text-lg sm:text-xl font-bold tabular-nums ${
                isRight
                  ? 'bg-[#6b8771] text-[#faf7f0]'
                  : isWrongPick
                  ? 'bg-[#b26b62] text-[#fff8f5]'
                  : 'bg-[#f6efe0] hover:bg-[#ebe0ca] text-[#3a2e2b]'
              }`}
              style={{ fontFamily: 'var(--font-mono)' }}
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
        successText={`¡Exacto! 1.500 metros anotados en tu libreta (+${awarded} puntos).`}
        hints={SCENE4_RIDDLE.hints}
        hintLevel={hintLevel}
        onAdvanceHint={() => {
          if (hintLevel < 2) {
            onHintUsed?.();
            setHintLevel((lvl) => (lvl === 0 ? 1 : 2));
          }
        }}
        onContinue={onAdvance}
        continueLabel="Ir hacia la caja fuerte"
      />
    </ParchmentPanel>
  );
}
