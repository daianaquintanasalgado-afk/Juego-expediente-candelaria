import { useMemo, useState, useEffect } from 'react';
import { Eye } from 'lucide-react';
import { SceneId } from '../game/types';
import { AMBIENT_HOTSPOTS, SCENE_IMAGES } from '../game/data';
import { audio } from '../lib/audio';

interface AtmosphereLayerProps {
  scene: SceneId;
  pointer: { x: number; y: number };
  alarmActive: boolean;
  lowTime?: boolean;
}

export function AtmosphereLayer({
  scene,
  pointer,
  alarmActive,
  lowTime = false,
}: AtmosphereLayerProps) {
  const [thought, setThought] = useState<string | null>(null);

  useEffect(() => {
    setThought(null);
  }, [scene]);

  useEffect(() => {
    if (!thought) return;
    const t = window.setTimeout(() => setThought(null), 4200);
    return () => window.clearTimeout(t);
  }, [thought]);

  const imageSrc = SCENE_IMAGES[scene];
  const isOutdoorRain = scene === 1 || scene === 2 || scene === 8;
  const isHeavySafeBackdrop = scene === 6 || scene === 7;
  const isCover = scene === 1;
  const sceneHotspots = useMemo(
    () => AMBIENT_HOTSPOTS.filter((h) => h.scene === scene),
    [scene]
  );

  const bgOffsetX = (pointer.x - 0.5) * -24;
  const bgOffsetY = (pointer.y - 0.5) * -15;
  const midOffsetX = (pointer.x - 0.5) * -38;
  const midOffsetY = (pointer.y - 0.5) * -22;

  const beamX = pointer.x * 100;
  const beamY = pointer.y * 100;

  const rainDrops = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        left: `${(i * 3.6 + (i % 5) * 1.4) % 104}%`,
        delay: `${(i * 0.19) % 1.4}s`,
        duration: `${0.95 + (i % 4) * 0.18}s`,
        height: `${50 + (i % 5) * 16}px`,
        opacity: 0.18 + (i % 3) * 0.08,
      })),
    []
  );

  const dustMotes = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        left: `${(i * 6.8 + 4) % 94}%`,
        top: `${(i * 11.7 + 12) % 86}%`,
        size: `${2.5 + (i % 3) * 1.4}px`,
        delay: `${(i * 0.65) % 6}s`,
        duration: `${6.5 + (i % 5) * 1.9}s`,
      })),
    []
  );

  const veilAlpha = isCover ? 0.28 : isHeavySafeBackdrop ? 0.42 : 0.28;

  return (
    <>
      <div className="no-print pointer-events-none fixed inset-0 overflow-hidden bg-[#3a4554]" aria-hidden="true">
        <div
          className="absolute -inset-8 transition-transform duration-150 ease-out"
          style={{
            transform: `translate3d(${bgOffsetX}px, ${bgOffsetY}px, 0) scale(1.06)`,
          }}
        >
          <img
            src={imageSrc}
            alt=""
            referrerPolicy="no-referrer"
            className={`h-full w-full object-cover object-center transition-[filter] duration-500 ${
              isCover
                ? 'saturate-[0.58] brightness-[0.98] contrast-[0.88] blur-[2px]'
                : isHeavySafeBackdrop
                ? 'saturate-[0.48] brightness-[0.72] contrast-[0.9] blur-[4px] scale-105'
                : 'saturate-[0.58] brightness-[0.92] contrast-[0.9]'
            }`}
          />
          <div
            className="absolute inset-0"
            style={{
              background: isCover
                ? 'linear-gradient(180deg, rgba(226, 200, 152, 0.34) 0%, rgba(212, 185, 146, 0.26) 55%, rgba(68, 76, 92, 0.32) 100%)'
                : 'radial-gradient(ellipse at 50% 45%, rgba(232, 214, 182, 0.16) 0%, rgba(56, 66, 82, 0.28) 88%)',
            }}
          />
        </div>

        {/* Gentle warm lantern glow */}
        {scene === 1 && (
          <div
            className="animate-lamp-flicker absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 26% 39%, rgba(238, 214, 162, 0.26) 0%, transparent 28%), radial-gradient(circle at 73% 43%, rgba(238, 214, 162, 0.24) 0%, transparent 26%)',
            }}
          />
        )}
        {scene === 2 && (
          <div
            className="animate-lamp-flicker absolute inset-0"
            style={{
              background: 'radial-gradient(circle at 70% 35%, rgba(238, 214, 162, 0.22) 0%, transparent 34%)',
            }}
          />
        )}
        {scene === 3 && (
          <>
            <div
              className="animate-lamp-flicker absolute inset-0"
              style={{
                background: 'radial-gradient(circle at 50% 24%, rgba(238, 214, 162, 0.22) 0%, transparent 40%)',
              }}
            />
            <div
              className="absolute left-[36%] bottom-[31%] w-16 h-24"
              style={{ transform: `translate3d(${midOffsetX * 0.25}px, ${midOffsetY * 0.2}px, 0)` }}
            >
              {[0, 1, 2].map((s) => (
                <div
                  key={s}
                  className="animate-steam absolute bottom-0 rounded-full bg-[#faf5ea]/40 blur-[6px]"
                  style={{
                    left: `${14 + s * 14}px`,
                    width: `${16 + s * 4}px`,
                    height: `${34 + s * 6}px`,
                    animationDelay: `${s * 1.35}s`,
                  }}
                />
              ))}
            </div>
          </>
        )}

        {/* Rain streaks */}
        {isOutdoorRain && (
          <div
            className="absolute inset-0"
            style={{ transform: `translate3d(${midOffsetX * 0.35}px, 0, 0)` }}
          >
            {rainDrops.map((drop, i) => (
              <div
                key={i}
                className="animate-rain absolute top-0 w-[1.5px] rounded-full bg-[#eef2f6]"
                style={{
                  left: drop.left,
                  height: drop.height,
                  opacity: drop.opacity,
                  animationDelay: drop.delay,
                  animationDuration: drop.duration,
                }}
              />
            ))}
          </div>
        )}

        {/* Dust motes */}
        <div
          className="absolute inset-0"
          style={{ transform: `translate3d(${midOffsetX * 0.5}px, ${midOffsetY * 0.5}px, 0)` }}
        >
          {dustMotes.map((m, i) => (
            <div
              key={i}
              className="animate-dust absolute rounded-full bg-[#f5e7c4]"
              style={{
                left: m.left,
                top: m.top,
                width: m.size,
                height: m.size,
                animationDelay: m.delay,
                animationDuration: m.duration,
              }}
            />
          ))}
        </div>

        {/* Flashlight beam veil — subtly flickers when <= 15s ("Tinta y Pulso") */}
        <div
          className={`absolute inset-0 transition-opacity duration-300 ${lowTime ? 'animate-beam-flicker' : ''}`}
          style={{
            background: `radial-gradient(circle 300px at ${beamX}% ${beamY}%, rgba(255, 244, 214, 0.16) 0%, rgba(56, 65, 80, ${
              veilAlpha * 0.25
            }) 40%, rgba(44, 52, 66, ${veilAlpha}) 84%)`,
          }}
        />

        {/* Soft edge vignette */}
        <div
          className="absolute inset-0"
          style={{ boxShadow: 'inset 0 0 85px rgba(42, 46, 56, 0.38)' }}
        />

        {/* "Tinta y Pulso" heartbeat darkening rim in last 15 seconds */}
        {lowTime && (
          <div
            className="animate-heartbeat-pulse absolute inset-0"
            style={{
              boxShadow: 'inset 0 0 110px 26px rgba(98, 44, 38, 0.85)',
            }}
          />
        )}

        {/* Soft rose alarm flash */}
        {alarmActive && (
          <div
            className="animate-alarm-flash absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(168, 88, 78, 0.26) 0%, rgba(154, 76, 68, 0.68) 100%)',
            }}
          />
        )}
      </div>

      {/* Subtle interactive ambient props (hover & click for detective thoughts) */}
      <div className="no-print pointer-events-none fixed inset-0 z-10 overflow-hidden">
        {sceneHotspots.map((hs) => (
          <button
            key={hs.id}
            type="button"
            title={hs.label}
            aria-label={hs.label}
            onClick={() => {
              audio.playClick();
              setThought(hs.thought);
            }}
            style={{ left: hs.left, top: hs.top }}
            className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-[#3a2e2b]/65 bg-[#faf6ec]/60 text-[#3a2e2b] opacity-55 backdrop-blur-[1px] transition-all duration-150 hover:opacity-100 hover:scale-110 hover:bg-[#faf6ec]/95"
          >
            <Eye className="w-4 h-4" />
          </button>
        ))}

        {/* Detective thought bubble */}
        {thought && (
          <div
            role="status"
            className="pointer-events-auto fixed bottom-24 left-1/2 z-40 -translate-x-1/2 max-w-md w-[88vw] sm:w-auto rounded-2xl border-2 border-[#3a2e2b] bg-[#fffcf5]/96 px-4 py-2.5 text-center text-base sm:text-lg italic text-[#3a2e2b] shadow-[0_4px_0_rgba(58,46,43,0.4)] animate-note-appear"
          >
            {thought}
          </div>
        )}
      </div>
    </>
  );
}
