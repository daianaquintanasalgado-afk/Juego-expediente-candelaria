import { useState } from 'react';
import {
  Briefcase,
  Download,
  FileText,
  Printer,
  RotateCcw,
  ShieldCheck,
  X,
  Eye,
  Zap,
} from 'lucide-react';
import {
  DECLASSIFIED_STEPS,
  getEarnedAchievements,
  getMedalForScore,
} from '../../game/data';
import { SceneId, ScoreBreakdown } from '../../game/types';
import { InkButton, ParchmentPanel } from '../HandControls';
import { audio } from '../../lib/audio';

interface Scene8FinalProps {
  score: number;
  breakdown: ScoreBreakdown;
  totalErrors: number;
  penaltyPoints: number;
  hintsUsedCount: number;
  sceneDurations: Partial<Record<SceneId, number>>;
  briefcaseOpened: boolean;
  playerName: string;
  onOpenBriefcase: () => void;
  onReplay: () => void;
}

export function Scene8Final({
  score,
  breakdown,
  totalErrors,
  penaltyPoints,
  hintsUsedCount,
  sceneDurations,
  briefcaseOpened,
  playerName,
  onOpenBriefcase,
  onReplay,
}: Scene8FinalProps) {
  const [showArchive, setShowArchive] = useState(false);
  const medal = getMedalForScore(score);
  const displayName = playerName.trim() || 'Agente de La Candelaria';
  const badges = getEarnedAchievements({ hintsUsedCount, totalErrors, sceneDurations });

  const handleBriefcaseClick = () => {
    audio.playBriefcaseOpen();
    onOpenBriefcase();
  };

  const downloadCarnetPng = () => {
    audio.playPaper();
    const canvas = document.createElement('canvas');
    canvas.width = 1040;
    canvas.height = 660;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Soft cream cardstock background
    ctx.fillStyle = '#faf6ec';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle warm paper corner tint
    const grad = ctx.createRadialGradient(840, 560, 40, 840, 560, 520);
    grad.addColorStop(0, 'rgba(201, 179, 145, 0.28)');
    grad.addColorStop(1, 'rgba(201, 179, 145, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Outer espresso rounded frame
    ctx.strokeStyle = '#3a2e2b';
    ctx.lineWidth = 10;
    ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);
    ctx.lineWidth = 2;
    ctx.strokeRect(46, 46, canvas.width - 92, canvas.height - 92);

    // Header
    ctx.fillStyle = '#7a6456';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('DIVISIÓN DE LÓGICA · LA CANDELARIA, BOGOTÁ', 82, 108);

    ctx.fillStyle = '#3a2e2b';
    ctx.font = 'bold 46px sans-serif';
    ctx.fillText('Carnet de Investigador Experto', 82, 162);

    ctx.strokeStyle = '#3a2e2b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(82, 186);
    ctx.lineTo(958, 186);
    ctx.stroke();

    // Tilted red ink stamp
    ctx.save();
    ctx.translate(848, 118);
    ctx.rotate((-12 * Math.PI) / 180);
    ctx.strokeStyle = '#a45c54';
    ctx.lineWidth = 5;
    ctx.strokeRect(-92, -38, 184, 76);
    ctx.fillStyle = '#a45c54';
    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('CASO', 0, -4);
    ctx.fillText('RESUELTO', 0, 26);
    ctx.restore();

    // Medal emblem left
    ctx.save();
    ctx.translate(200, 355);
    ctx.fillStyle = '#3a4759';
    ctx.fillRect(-48, -110, 38, 100);
    ctx.fillStyle = '#a45c54';
    ctx.fillRect(10, -110, 38, 100);
    ctx.beginPath();
    ctx.arc(0, 12, 74, 0, Math.PI * 2);
    ctx.fillStyle = medal.color;
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#3a2e2b';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 12, 56, 0, Math.PI * 2);
    ctx.fillStyle = medal.accent;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = medal.color;
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★', 0, 28);
    ctx.fillStyle = '#3a2e2b';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(`Medalla ${medal.tier}`, 0, 126);
    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#7a6456';
    ctx.fillText(medal.range, 0, 152);
    ctx.restore();

    // Agent info right
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7a6456';
    ctx.font = '22px sans-serif';
    ctx.fillText('Agente acreditado', 345, 256);
    ctx.fillStyle = '#3a2e2b';
    ctx.font = 'bold 52px sans-serif';
    ctx.fillText(displayName.slice(0, 26), 345, 314);
    ctx.fillStyle = '#9c6553';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(medal.subtitle, 345, 354);

    ctx.fillStyle = '#3a2e2b';
    ctx.font = 'bold 40px monospace';
    ctx.fillText(`Puntaje: ${score} / 100`, 345, 420);

    ctx.font = '21px monospace';
    ctx.fillStyle = '#6d584b';
    ctx.fillText(
      `B: ${breakdown.riddleB} · C: ${breakdown.riddleC} · D: ${breakdown.riddleD} · Maletín: ${breakdown.maletin}`,
      345,
      462
    );
    if (penaltyPoints > 0) {
      ctx.fillStyle = '#a45c54';
      ctx.fillText(`Penalizaciones (${totalErrors}): −${penaltyPoints} pts`, 345, 496);
    }

    // Earned achievement seals
    if (badges.length > 0) {
      ctx.fillStyle = '#3a2e2b';
      ctx.font = 'bold 22px sans-serif';
      const label = badges.map((b) => `• ${b.title}`).join('   ');
      ctx.fillText(`Logros: ${label}`, 345, 550);
    }

    ctx.fillStyle = '#857164';
    ctx.font = '18px monospace';
    ctx.fillText('Expediente La Candelaria · Asignatura Lógica', 82, 606);

    const link = document.createElement('a');
    link.download = `carnet-expediente-${displayName.toLowerCase().replace(/\s+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  if (!briefcaseOpened) {
    return (
      <ParchmentPanel className="w-full max-w-lg text-center animate-note-appear">
        <p className="text-base text-[#7a6456]">Casa número 22 · Temporizador detenido</p>
        <h2
          className="mt-1 text-3xl sm:text-4xl font-semibold text-[#3a2e2b]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          El maletín perdido
        </h2>

        <div className="relative mx-auto my-5 w-48 sm:w-56">
          <div className="animate-gold-pulse absolute -inset-4 rounded-full bg-[#e9d0a0]/45 blur-2xl" />
          <svg viewBox="0 0 220 150" className="relative w-full h-auto drop-shadow-md" aria-hidden="true">
            <path
              d="M80 42 L80 26 C80 18, 140 18, 140 26 L140 42"
              fill="none"
              stroke="#3a2e2b"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <path
              d="M80 42 L80 26 C80 18, 140 18, 140 26 L140 42"
              fill="none"
              stroke="#7c604d"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <rect x="20" y="40" width="180" height="96" rx="14" fill="#7c604d" stroke="#3a2e2b" strokeWidth="4" />
            <rect x="20" y="40" width="180" height="36" rx="10" fill="#8f715d" stroke="#3a2e2b" strokeWidth="3.5" />
            <rect x="54" y="64" width="22" height="22" rx="4" fill="#dfc188" stroke="#3a2e2b" strokeWidth="2.5" />
            <rect x="144" y="64" width="22" height="22" rx="4" fill="#dfc188" stroke="#3a2e2b" strokeWidth="2.5" />
            <circle cx="65" cy="75" r="3" fill="#3a2e2b" />
            <circle cx="155" cy="75" r="3" fill="#3a2e2b" />
          </svg>
        </div>

        <p className="text-lg sm:text-xl leading-snug text-[#4f3d33]">
          ¡Lo lograste, <strong>{displayName}</strong>! Bajo la lámpara cálida reposa el maletín intacto. Ábrelo para sumar tus últimos 10 puntos y recibir tu carnet oficial.
        </p>

        <div className="mt-6">
          <InkButton variant="gold" size="lg" onClick={handleBriefcaseClick}>
            <Briefcase className="w-5 h-5" />
            Abrir el maletín
          </InkButton>
        </div>
      </ParchmentPanel>
    );
  }

  return (
    <div className="w-full max-w-2xl max-h-[75vh] overflow-y-auto parchment-scroll px-1 animate-note-appear">
      {/* Antique Cardstock Official Detective ID Badge (Print-ready) */}
      <div className="print-carnet paper-surface ink-border relative mx-auto overflow-hidden p-5 sm:p-7 text-[#3a2e2b]">
        <div
          className="no-print pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 h-40 w-96 rounded-full bg-[#e9d0a0]/40 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex items-start justify-between gap-4 border-b-[2.5px] border-[#3a2e2b] pb-3">
          <div>
            <p className="text-xs sm:text-sm font-bold tracking-wider text-[#7a6456]" style={{ fontFamily: 'var(--font-mono)' }}>
              DIVISIÓN DE LÓGICA · LA CANDELARIA
            </p>
            <h2
              className="mt-0.5 text-2xl sm:text-3xl font-bold leading-tight text-[#3a2e2b]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Carnet oficial de investigador experto
            </h2>
          </div>

          <div
            className="animate-stamp-slam shrink-0 border-[3px] border-[#a45c54] px-2.5 py-1 text-center text-xs sm:text-sm font-bold leading-tight text-[#a45c54] opacity-90"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            CASO
            <br />
            RESUELTO
          </div>
        </div>

        <div className="relative mt-4 flex flex-col sm:flex-row items-center gap-5">
          {/* Medal emblem */}
          <div className="shrink-0 text-center">
            <svg viewBox="0 0 110 126" className="w-24 sm:w-28 h-auto drop-shadow-sm" aria-label={`Medalla ${medal.tier}`}>
              <path d="M32 6 L55 54 L42 60 L18 6 Z" fill="#515f73" stroke="#3a2e2b" strokeWidth="2.5" />
              <path d="M78 6 L55 54 L68 60 L92 6 Z" fill="#a45c54" stroke="#3a2e2b" strokeWidth="2.5" />
              <circle cx="55" cy="78" r="38" fill={medal.color} stroke="#3a2e2b" strokeWidth="3.5" />
              <circle cx="55" cy="78" r="30" fill={medal.accent} stroke="#3a2e2b" strokeWidth="2" />
              <polygon
                points="55,56 61,70 76,71 65,81 68,96 55,88 42,96 45,81 34,71 49,70"
                fill={medal.color}
                stroke="#3a2e2b"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
            <p
              className="mt-1 text-xl font-bold"
              style={{ color: medal.color, fontFamily: 'var(--font-display)' }}
            >
              Medalla de {medal.tier}
            </p>
            <p className="text-xs text-[#7a6456]">{medal.range}</p>
          </div>

          <div className="flex-1 text-center sm:text-left">
            <p className="text-sm text-[#7a6456]">Investigador experto</p>
            <p
              className="text-3xl font-bold text-[#3a2e2b] break-words"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {displayName}
            </p>
            <p className="mt-0.5 text-base font-semibold text-[#9c6553]">{medal.subtitle}</p>

            <div className="mt-2.5 flex items-baseline justify-center sm:justify-start gap-2">
              <span className="text-base text-[#6d584b]">Puntaje total:</span>
              <span
                className="text-3xl font-bold text-[#3a2e2b] tabular-nums"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {score} / 100
              </span>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-0.5 border-t border-dashed border-[#3a2e2b]/25 pt-2 text-sm text-[#6d584b] tabular-nums">
              <span>Plano (B): {breakdown.riddleB} pts</span>
              <span>Caja (C): {breakdown.riddleC} pts</span>
              <span>Sobre (D): {breakdown.riddleD} pts</span>
              <span>Maletín: {breakdown.maletin} pts</span>
              {penaltyPoints > 0 && (
                <span className="col-span-2 font-bold text-[#a45c54]">
                  Penalizaciones ({totalErrors}): −{penaltyPoints} pts
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Hidden Detective Achievement Seals */}
        {badges.length > 0 && (
          <div className="relative mt-4 border-t border-dashed border-[#3a2e2b]/25 pt-3">
            <p className="mb-2 text-center sm:text-left text-xs font-bold uppercase tracking-wider text-[#7a6456]">
              Sellos especiales desbloqueados
            </p>
            <div className="flex flex-wrap justify-center sm:justify-start gap-2.5">
              {badges.map((badge) => (
                <div
                  key={badge.id}
                  className="flex items-center gap-2 rounded-2xl border-2 border-[#3a2e2b] bg-[#f4ebd6] px-3 py-1.5 text-sm"
                >
                  {badge.id === 'hawk' && <Eye className="w-4 h-4 text-[#515f73]" />}
                  {badge.id === 'scratchless' && <ShieldCheck className="w-4 h-4 text-[#54755d]" />}
                  {badge.id === 'speed' && <Zap className="w-4 h-4 text-[#b5945b]" />}
                  <span className="font-bold text-[#3a2e2b]">{badge.title}</span>
                  <span className="hidden sm:inline text-xs text-[#6d584b]">· {badge.description}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action controls (hidden when printing) */}
        <div className="no-print relative mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <InkButton
            variant="secondary"
            size="sm"
            tiltAlt
            onClick={() => {
              audio.playPaper();
              setShowArchive(true);
            }}
          >
            <FileText className="w-4 h-4" />
            Archivos Desclasificados
          </InkButton>
          <InkButton variant="gold" size="sm" onClick={downloadCarnetPng}>
            <Download className="w-4 h-4" />
            Descargar imagen
          </InkButton>
          <InkButton
            variant="secondary"
            size="sm"
            onClick={() => {
              audio.playClick();
              window.print();
            }}
          >
            <Printer className="w-4 h-4" />
            Imprimir / PDF
          </InkButton>
          <InkButton variant="primary" size="sm" onClick={onReplay}>
            <RotateCcw className="w-4 h-4" />
            Jugar de nuevo
          </InkButton>
        </div>
      </div>

      {/* Archivos Desclasificados Modal */}
      {showArchive && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-[#283241]/60 p-4 backdrop-blur-[3px]"
          onClick={() => setShowArchive(false)}
        >
          <div
            className="paper-surface ink-border relative w-full max-w-2xl max-h-[85vh] overflow-y-auto parchment-scroll p-6 sm:p-7 text-left animate-note-appear"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b-2 border-[#3a2e2b]/18 pb-3">
              <div>
                <h3
                  className="text-2xl sm:text-3xl font-bold text-[#3a2e2b]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Archivos Desclasificados
                </h3>
                <p className="text-base text-[#7a6456]">
                  Explicación paso a paso de cada acertijo lógico-matemático
                </p>
              </div>
              <button
                type="button"
                aria-label="Cerrar archivos"
                onClick={() => {
                  audio.playClick();
                  setShowArchive(false);
                }}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#3a2e2b] bg-[#f4ebda] hover:bg-[#e9dcc4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {DECLASSIFIED_STEPS.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#3a2e2b]/15 bg-[#f4ecda] px-4 py-3"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4
                      className="text-lg font-semibold text-[#3a2e2b]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {item.title}
                    </h4>
                    <span
                      className="text-xs font-bold text-[#9c6553]"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {item.rule}
                    </span>
                  </div>
                  <p className="mt-1 text-base leading-snug text-[#4f3d33]">
                    {item.explanation}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 flex justify-end">
              <InkButton variant="secondary" size="sm" onClick={() => setShowArchive(false)}>
                Cerrar
              </InkButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
