import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Clock, Volume2, VolumeX } from 'lucide-react';
import { GameState, NotebookEntry, SceneId } from './game/types';
import {
  MAX_ALLOWED_ERRORS,
  SCENE_TIME_LIMIT_SECONDS,
  SCENE_TITLES,
  penaltyForErrorNumber,
} from './game/data';
import { audio } from './lib/audio';
import { AtmosphereLayer } from './components/AtmosphereLayer';
import { DetectiveHands } from './components/DetectiveHands';
import { DefeatScreen } from './components/DefeatScreen';
import { Scene1Portada } from './components/scenes/Scene1Portada';
import { Scene2Habitacion } from './components/scenes/Scene2Habitacion';
import { Scene3Bar } from './components/scenes/Scene3Bar';
import { Scene4Bodega } from './components/scenes/Scene4Bodega';
import { Scene5CajaFuerte } from './components/scenes/Scene5CajaFuerte';
import { Scene6PrimerSobre } from './components/scenes/Scene6PrimerSobre';
import { Scene7UltimoEnigma } from './components/scenes/Scene7UltimoEnigma';
import { Scene8Final } from './components/scenes/Scene8Final';

const INITIAL_STATE: GameState = {
  scene: 1,
  score: 0,
  breakdown: {
    riddleB: 0,
    riddleC: 0,
    riddleD: 0,
    maletin: 0,
  },
  notes: [],
  attempts: {
    riddleA: 0,
    riddleB: 0,
    riddleC: 0,
    riddleD: 0,
    riddleFinal: 0,
  },
  totalErrors: 0,
  penaltyPoints: 0,
  lastPenalty: null,
  hintsUsedCount: 0,
  sceneDurations: {},
  defeatReason: null,
  briefcaseOpened: false,
  playerName: '',
  showCredential: false,
};

function formatTime(totalSeconds: number): string {
  const s = Math.max(0, totalSeconds);
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export default function App() {
  const [game, setGame] = useState<GameState>(INITIAL_STATE);
  const [solvedScenes, setSolvedScenes] = useState<Partial<Record<SceneId, boolean>>>({});
  const [secondsLeft, setSecondsLeft] = useState(SCENE_TIME_LIMIT_SECONDS);
  const [transitionPhase, setTransitionPhase] = useState<'idle' | 'out' | 'in'>('idle');
  const [muted, setMuted] = useState(false);
  const [pointer, setPointer] = useState({ x: 0.5, y: 0.48 });
  const [alarmActive, setAlarmActive] = useState(false);
  const [latestNoteId, setLatestNoteId] = useState<string | null>(null);
  const [runKey, setRunKey] = useState(0);
  const transitionTimer = useRef<number | null>(null);
  const alarmTimer = useRef<number | null>(null);
  const noteAnimTimer = useRef<number | null>(null);

  const isCurrentSceneSolved = Boolean(solvedScenes[game.scene]);

  const isTimerActive =
    game.scene >= 2 &&
    game.scene <= 7 &&
    !isCurrentSceneSolved &&
    !game.defeatReason &&
    transitionPhase === 'idle';

  // Attenuate rain ambience dynamically based on indoor vs outdoor scene
  useEffect(() => {
    audio.setSceneAmbience(game.scene);
  }, [game.scene]);

  useEffect(() => {
    return () => {
      if (transitionTimer.current) window.clearTimeout(transitionTimer.current);
      if (alarmTimer.current) window.clearTimeout(alarmTimer.current);
      if (noteAnimTimer.current) window.clearTimeout(noteAnimTimer.current);
      audio.dispose();
    };
  }, []);

  const triggerAlarm = useCallback(() => {
    setAlarmActive(false);
    window.requestAnimationFrame(() => {
      setAlarmActive(true);
      if (alarmTimer.current) window.clearTimeout(alarmTimer.current);
      alarmTimer.current = window.setTimeout(() => setAlarmActive(false), 1350);
    });
  }, []);

  useEffect(() => {
    if (!isTimerActive) return;

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          audio.playAlarm();
          triggerAlarm();
          setGame((curr) => (curr.defeatReason ? curr : { ...curr, defeatReason: 'timeout' }));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isTimerActive, triggerAlarm]);

  const handlePointerMove = useCallback((clientX: number, clientY: number) => {
    const x = Math.max(0, Math.min(1, clientX / window.innerWidth));
    const y = Math.max(0, Math.min(1, clientY / window.innerHeight));
    setPointer({ x, y });
  }, []);

  const toggleMute = () => {
    audio.unlockAndStartRain();
    const next = !muted;
    setMuted(next);
    audio.setMuted(next);
  };

  const addNote = useCallback((entry: NotebookEntry) => {
    setGame((prev) => {
      if (prev.notes.some((n) => n.id === entry.id)) return prev;
      return {
        ...prev,
        notes: [...prev.notes, entry],
      };
    });
    // Handwriting ink-stroke reveal + pencil scratch audio
    setLatestNoteId(entry.id);
    audio.playPencilWrite();
    if (noteAnimTimer.current) window.clearTimeout(noteAnimTimer.current);
    noteAnimTimer.current = window.setTimeout(() => setLatestNoteId(null), 900);
  }, []);

  const markSceneSolved = useCallback(
    (sceneId: SceneId) => {
      const elapsed = SCENE_TIME_LIMIT_SECONDS - secondsLeft;
      setSolvedScenes((prev) => ({ ...prev, [sceneId]: true }));
      setGame((prev) => ({
        ...prev,
        sceneDurations: {
          ...prev.sceneDurations,
          [sceneId]:
            typeof prev.sceneDurations[sceneId] === 'number'
              ? prev.sceneDurations[sceneId]
              : elapsed,
        },
      }));
    },
    [secondsLeft]
  );

  const handleHintUsed = useCallback(() => {
    setGame((prev) => ({ ...prev, hintsUsedCount: prev.hintsUsedCount + 1 }));
  }, []);

  const walkToScene = useCallback(
    (nextScene: SceneId, options?: { markCurrentSolved?: boolean }) => {
      if (transitionPhase !== 'idle') return;
      audio.unlockAndStartRain();
      audio.playFootsteps(4);
      setTransitionPhase('out');

      if (options?.markCurrentSolved) {
        const elapsed = SCENE_TIME_LIMIT_SECONDS - secondsLeft;
        const currScene = game.scene;
        setSolvedScenes((prev) => ({ ...prev, [currScene]: true }));
        setGame((prev) => ({
          ...prev,
          sceneDurations: {
            ...prev.sceneDurations,
            [currScene]:
              typeof prev.sceneDurations[currScene] === 'number'
                ? prev.sceneDurations[currScene]
                : elapsed,
          },
        }));
      }

      if (transitionTimer.current) window.clearTimeout(transitionTimer.current);
      transitionTimer.current = window.setTimeout(() => {
        setGame((prev) => ({
          ...prev,
          scene: nextScene,
          lastPenalty: null,
        }));
        setSecondsLeft(SCENE_TIME_LIMIT_SECONDS);
        setTransitionPhase('in');
        // Play cozy brass shop bell chime upon entering El bar clandestino
        if (nextScene === 3) {
          audio.playBarBell();
        }
        transitionTimer.current = window.setTimeout(() => {
          setTransitionPhase('idle');
        }, 620);
      }, 520);
    },
    [transitionPhase, game.scene, secondsLeft]
  );

  const handleGoBack = () => {
    if (game.scene <= 1 || game.defeatReason || transitionPhase !== 'idle') return;
    const prevScene = (game.scene - 1) as SceneId;
    walkToScene(prevScene);
  };

  const handleStartWithName = (name: string) => {
    setGame((prev) => ({ ...prev, playerName: name }));
    walkToScene(2);
  };

  const handleWrongAttempt = (key: keyof GameState['attempts']) => {
    triggerAlarm();
    setGame((prev) => {
      if (prev.defeatReason) return prev;
      const nextTotalErrors = prev.totalErrors + 1;

      if (nextTotalErrors >= MAX_ALLOWED_ERRORS) {
        return {
          ...prev,
          totalErrors: nextTotalErrors,
          attempts: {
            ...prev.attempts,
            [key]: prev.attempts[key] + 1,
          },
          lastPenalty: null,
          defeatReason: 'errors',
        };
      }

      const penalty = penaltyForErrorNumber(nextTotalErrors);
      return {
        ...prev,
        totalErrors: nextTotalErrors,
        penaltyPoints: prev.penaltyPoints + penalty,
        lastPenalty: penalty,
        score: Math.max(0, prev.score - penalty),
        attempts: {
          ...prev.attempts,
          [key]: prev.attempts[key] + 1,
        },
      };
    });
  };

  const handleReplay = () => {
    audio.playFootsteps(3);
    setTransitionPhase('out');
    if (transitionTimer.current) window.clearTimeout(transitionTimer.current);
    transitionTimer.current = window.setTimeout(() => {
      setGame(INITIAL_STATE);
      setSolvedScenes({});
      setSecondsLeft(SCENE_TIME_LIMIT_SECONDS);
      setLatestNoteId(null);
      setRunKey((k) => k + 1);
      setAlarmActive(false);
      setTransitionPhase('in');
      transitionTimer.current = window.setTimeout(() => {
        setTransitionPhase('idle');
      }, 620);
    }, 480);
  };

  const penaltyDetail =
    game.lastPenalty !== null && game.totalErrors > 0 && game.totalErrors < MAX_ALLOWED_ERRORS
      ? `Fallo ${game.totalErrors}/${MAX_ALLOWED_ERRORS} · −${game.lastPenalty} pts`
      : undefined;

  const isLowTime =
    secondsLeft <= 15 &&
    game.scene >= 2 &&
    game.scene <= 7 &&
    !isCurrentSceneSolved &&
    !game.defeatReason;

  const showBackArrow =
    game.scene >= 2 && !game.defeatReason && !game.briefcaseOpened;

  const phaseClass =
    transitionPhase === 'out'
      ? 'animate-walk-out'
      : transitionPhase === 'in'
      ? 'animate-walk-in'
      : '';

  return (
    <div
      className="relative h-dvh w-full overflow-hidden select-none sm:select-auto bg-[#283241]"
      onPointerDown={() => {
        if (!muted) audio.unlockAndStartRain();
      }}
      onMouseMove={(e) => handlePointerMove(e.clientX, e.clientY)}
      onTouchMove={(e) => {
        const touch = e.touches[0];
        if (touch) handlePointerMove(touch.clientX, touch.clientY);
      }}
      onTouchStart={(e) => {
        const touch = e.touches[0];
        if (touch) handlePointerMove(touch.clientX, touch.clientY);
      }}
    >
      {/* Watercolor world + Tinta y Pulso + ambient clickable hotspots */}
      <AtmosphereLayer
        scene={game.scene}
        pointer={pointer}
        alarmActive={alarmActive}
        lowTime={isLowTime}
      />

      {/* Discrete top bar */}
      <header className="no-print pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-3 px-3 py-3 sm:px-6">
        <div className="pointer-events-auto flex items-center gap-2 rounded-2xl bg-[#faf6ec]/92 px-3.5 py-1.5 border-2 border-[#3a2e2b] shadow-[0_3px_0_rgba(58,46,43,0.45)] min-w-0">
          <span
            className="truncate text-sm sm:text-base font-semibold text-[#3a2e2b]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Escena {game.scene}: {SCENE_TITLES[game.scene]}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2 shrink-0">
          {game.scene >= 2 && game.scene <= 7 && (
            <div
              role="timer"
              aria-live="off"
              aria-label={
                isCurrentSceneSolved
                  ? 'Escena ya resuelta, revisando pistas'
                  : `Tiempo restante: ${secondsLeft} segundos`
              }
              className={`flex items-center gap-1.5 rounded-2xl border-2 px-3 py-1.5 text-sm sm:text-base font-bold tabular-nums shadow-[0_3px_0_rgba(58,46,43,0.45)] transition-colors ${
                isCurrentSceneSolved
                  ? 'border-[#6b8771] bg-[#e6efe7]/95 text-[#38523e]'
                  : isLowTime
                  ? 'border-[#3a2e2b] bg-[#b26b62] text-[#fffcf7]'
                  : 'border-[#3a2e2b] bg-[#faf6ec]/95 text-[#3a2e2b]'
              }`}
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              <Clock className="w-4 h-4 shrink-0" />
              <span>{isCurrentSceneSolved ? 'Revisión' : formatTime(secondsLeft)}</span>
            </div>
          )}

          {game.scene === 8 && (
            <div
              className="hidden sm:flex items-center gap-1.5 rounded-2xl border-2 border-[#6b8771] bg-[#e6efe7]/95 px-3 py-1.5 text-sm font-bold text-[#38523e]"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              <Clock className="w-4 h-4 shrink-0" />
              <span>Detenido</span>
            </div>
          )}

          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
            title={muted ? 'Activar sonido' : 'Silenciar sonido'}
            className="flex h-10 w-10 sm:h-11 sm:w-11 cursor-pointer items-center justify-center rounded-full border-2 border-[#3a2e2b] bg-[#faf6ec]/95 text-[#3a2e2b] shadow-[0_3px_0_rgba(58,46,43,0.45)] transition-transform duration-150 hover:scale-105 hover:-rotate-6"
          >
            {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Discrete left-edge back navigation arrow */}
      {showBackArrow && (
        <button
          type="button"
          onClick={handleGoBack}
          aria-label={`Regresar a la Escena ${game.scene - 1}`}
          title={`Volver a Escena ${game.scene - 1}: ${SCENE_TITLES[(game.scene - 1) as SceneId]}`}
          className="no-print ink-button fixed left-2 sm:left-4 top-[46%] -translate-y-1/2 z-30 flex h-10 w-10 sm:h-12 sm:w-12 cursor-pointer items-center justify-center bg-[#faf6ec]/95 hover:bg-[#eee4d0] text-[#3a2e2b]"
        >
          <ArrowLeft className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>
      )}

      {/* Center Stage */}
      <main
        key={`${runKey}-${game.defeatReason ? 'defeat' : game.scene}`}
        className={`relative z-20 flex h-full w-full items-center justify-center pl-14 pr-4 pt-16 pb-24 sm:px-16 sm:pb-28 ${phaseClass}`}
      >
        {game.defeatReason ? (
          <DefeatScreen
            reason={game.defeatReason}
            playerName={game.playerName}
            scene={game.scene}
            score={game.score}
            totalErrors={game.totalErrors}
            penaltyPoints={game.penaltyPoints}
            onRestart={handleReplay}
          />
        ) : (
          <>
            {game.scene === 1 && (
              <Scene1Portada
                initialName={game.playerName}
                onStart={handleStartWithName}
              />
            )}

            {game.scene === 2 && (
              <Scene2Habitacion
                alreadySolved={Boolean(solvedScenes[2])}
                penaltyDetail={penaltyDetail}
                onHintUsed={handleHintUsed}
                onSolve={() => {
                  markSceneSolved(2);
                  addNote({
                    id: 'riddleA',
                    label: 'Dirección (REAL)',
                    value: '25 32 (REAL)',
                  });
                }}
                onWrong={() => handleWrongAttempt('riddleA')}
                onAdvance={() => walkToScene(3)}
              />
            )}

            {game.scene === 3 && (
              <Scene3Bar
                alreadySolved={Boolean(solvedScenes[3])}
                playerName={game.playerName}
                onAdvance={() => walkToScene(4, { markCurrentSolved: true })}
              />
            )}

            {game.scene === 4 && (
              <Scene4Bodega
                alreadySolved={Boolean(solvedScenes[4])}
                savedPoints={game.breakdown.riddleB}
                wrongAttempts={game.attempts.riddleB}
                penaltyDetail={penaltyDetail}
                onHintUsed={handleHintUsed}
                onSolve={(pts) => {
                  markSceneSolved(4);
                  setGame((prev) => ({
                    ...prev,
                    score: prev.score + pts,
                    breakdown: { ...prev.breakdown, riddleB: pts },
                  }));
                  addNote({
                    id: 'riddleB',
                    label: 'Distancia bodega',
                    value: '1500 m',
                    points: pts,
                  });
                }}
                onWrong={() => handleWrongAttempt('riddleB')}
                onAdvance={() => walkToScene(5)}
              />
            )}

            {game.scene === 5 && (
              <Scene5CajaFuerte
                alreadySolved={Boolean(solvedScenes[5])}
                savedPoints={game.breakdown.riddleC}
                wrongAttempts={game.attempts.riddleC}
                penaltyDetail={penaltyDetail}
                onHintUsed={handleHintUsed}
                onSolve={(pts) => {
                  markSceneSolved(5);
                  setGame((prev) => ({
                    ...prev,
                    score: prev.score + pts,
                    breakdown: { ...prev.breakdown, riddleC: pts },
                  }));
                  addNote({
                    id: 'riddleC',
                    label: 'Caja fuerte',
                    value: 'Arista 4 · x = 6',
                    points: pts,
                  });
                }}
                onWrong={() => handleWrongAttempt('riddleC')}
                onAdvance={() => walkToScene(6)}
              />
            )}

            {game.scene === 6 && (
              <Scene6PrimerSobre
                alreadySolved={Boolean(solvedScenes[6])}
                savedPoints={game.breakdown.riddleD}
                wrongAttempts={game.attempts.riddleD}
                penaltyDetail={penaltyDetail}
                onHintUsed={handleHintUsed}
                onSolve={(pts) => {
                  markSceneSolved(6);
                  setGame((prev) => ({
                    ...prev,
                    score: prev.score + pts,
                    breakdown: { ...prev.breakdown, riddleD: pts },
                  }));
                  addNote({
                    id: 'riddleD',
                    label: 'Nota algebraica',
                    value: 'Nota confirmada',
                    points: pts,
                  });
                }}
                onWrong={() => handleWrongAttempt('riddleD')}
                onAdvance={() => walkToScene(7)}
              />
            )}

            {game.scene === 7 && (
              <Scene7UltimoEnigma
                alreadySolved={Boolean(solvedScenes[7])}
                penaltyDetail={penaltyDetail}
                onHintUsed={handleHintUsed}
                onSolve={() => {
                  markSceneSolved(7);
                  addNote({
                    id: 'riddleFinal',
                    label: 'Ubicación final',
                    value: 'Casa 22',
                  });
                }}
                onWrong={() => handleWrongAttempt('riddleFinal')}
                onAdvance={() => walkToScene(8)}
              />
            )}

            {game.scene === 8 && (
              <Scene8Final
                score={game.score}
                breakdown={game.breakdown}
                totalErrors={game.totalErrors}
                penaltyPoints={game.penaltyPoints}
                hintsUsedCount={game.hintsUsedCount}
                sceneDurations={game.sceneDurations}
                briefcaseOpened={game.briefcaseOpened}
                playerName={game.playerName}
                onOpenBriefcase={() => {
                  setGame((prev) => ({
                    ...prev,
                    briefcaseOpened: true,
                    showCredential: true,
                    score: prev.score + 10,
                    breakdown: { ...prev.breakdown, maletin: 10 },
                  }));
                  addNote({
                    id: 'maletin',
                    label: 'Maletín',
                    value: 'Recuperado',
                    points: 10,
                  });
                }}
                onReplay={handleReplay}
              />
            )}
          </>
        )}
      </main>

      {/* Detective hands with handwriting ink reveal + low-time flashlight flicker */}
      <DetectiveHands
        scene={game.scene}
        score={game.score}
        totalErrors={game.totalErrors}
        penaltyPoints={game.penaltyPoints}
        notes={game.notes}
        latestNoteId={latestNoteId}
        lowTime={isLowTime}
        pointer={pointer}
      />
    </div>
  );
}
