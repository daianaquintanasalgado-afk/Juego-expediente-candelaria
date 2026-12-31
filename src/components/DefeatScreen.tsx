import { RotateCcw, AlertOctagon, Clock } from 'lucide-react';
import { DefeatReason, SceneId } from '../game/types';
import { SCENE_TITLES } from '../game/data';
import { InkButton, ParchmentPanel } from './HandControls';

interface DefeatScreenProps {
  reason: Exclude<DefeatReason, null>;
  playerName: string;
  scene: SceneId;
  score: number;
  totalErrors: number;
  penaltyPoints: number;
  onRestart: () => void;
}

export function DefeatScreen({
  reason,
  playerName,
  scene,
  score,
  totalErrors,
  penaltyPoints,
  onRestart,
}: DefeatScreenProps) {
  const isTimeout = reason === 'timeout';
  const displayName = playerName.trim() || 'Agente novato';

  return (
    <ParchmentPanel className="relative w-full max-w-lg text-center animate-note-appear">
      {/* Tilted red ink stamp */}
      <div
        className="animate-stamp-slam mx-auto mb-3 inline-block border-[3px] border-[#a45c54] px-4 py-1 text-base sm:text-lg font-bold tracking-wider text-[#a45c54] opacity-90"
        style={{ fontFamily: 'var(--font-mono)' }}
      >
        MISIÓN FALLIDA
      </div>

      <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full border-[2.5px] border-[#a45c54] bg-[#fbe8e5] text-[#a45c54]">
        {isTimeout ? <Clock className="w-7 h-7" /> : <AlertOctagon className="w-7 h-7" />}
      </div>

      <h2
        className="text-3xl sm:text-4xl font-bold text-[#241913]"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {isTimeout ? 'Se agotó el minuto' : 'Cuarto fallo acumulado'}
      </h2>

      <p className="mt-2 text-lg sm:text-xl leading-snug text-[#4a3222]">
        {isTimeout ? (
          <>
            Lo sentimos, <strong>{displayName}</strong>. El reloj llegó a 00:00 en{' '}
            <strong>Escena {scene}: {SCENE_TITLES[scene]}</strong> y el sospechoso logró escapar con el maletín.
          </>
        ) : (
          <>
            Lo sentimos, <strong>{displayName}</strong>. La alarma de La Candelaria se disparó por cuarta vez en{' '}
            <strong>Escena {scene}: {SCENE_TITLES[scene]}</strong> y el caso ha sido cerrado.
          </>
        )}
      </p>

      <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl border-2 border-[#4a3222]/25 bg-[#ece0c3] px-3 py-3 text-center tabular-nums">
        <div>
          <p className="text-xs text-[#6b4933]">Escena</p>
          <p className="text-xl font-bold text-[#241913]" style={{ fontFamily: 'var(--font-mono)' }}>
            {scene}/8
          </p>
        </div>
        <div>
          <p className="text-xs text-[#6b4933]">Errores</p>
          <p className="text-xl font-bold text-[#a45c54]" style={{ fontFamily: 'var(--font-mono)' }}>
            {totalErrors}/4
          </p>
        </div>
        <div>
          <p className="text-xs text-[#6b4933]">Puntaje</p>
          <p className="text-xl font-bold text-[#241913]" style={{ fontFamily: 'var(--font-mono)' }}>
            {score}
          </p>
        </div>
      </div>

      {penaltyPoints > 0 && (
        <p className="mt-2 text-sm font-bold text-[#a45c54] tabular-nums">
          Penalizaciones acumuladas: −{penaltyPoints} puntos
        </p>
      )}

      <div className="mt-6 flex justify-center">
        <InkButton variant="primary" size="lg" onClick={onRestart}>
          <RotateCcw className="w-5 h-5" />
          Reiniciar misión
        </InkButton>
      </div>
    </ParchmentPanel>
  );
}
