import React, { useState } from 'react';
import { BookOpen, Play, X } from 'lucide-react';
import { RULES_ITEMS } from '../../game/data';
import { InkButton } from '../HandControls';
import { audio } from '../../lib/audio';

interface Scene1PortadaProps {
  initialName: string;
  onStart: (name: string) => void;
}

export function Scene1Portada({ initialName, onStart }: Scene1PortadaProps) {
  const [name, setName] = useState(initialName);
  const [nameError, setNameError] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const trimmedName = name.trim();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmedName) {
      setNameError(true);
      return;
    }
    onStart(trimmedName);
  };

  return (
    <div className="relative flex w-full max-w-2xl flex-col items-center justify-center px-2 py-1">
      {/* Soft cozy sticker-cloud headline styled like Little Problems (muted ochre + cream + warm espresso outline) */}
      <div className="relative z-10 -mb-5 flex flex-col items-center animate-note-appear">
        <span
          className="mb-1.5 rounded-full border-2 border-[#3a2e2b] bg-[#f4e7cb] px-3.5 py-0.5 text-xs sm:text-sm font-semibold text-[#644f41] shadow-[0_2px_0_rgba(58,46,43,0.45)]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Caso confidencial: La Candelaria
        </span>

        <div className="cloud-banner px-6 py-2 sm:px-8 sm:py-2.5">
          <h1
            className="cozy-title-stroke text-center text-3xl sm:text-[44px] font-bold leading-[1.06] text-balance"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Expediente La Candelaria
          </h1>
        </div>
      </div>

      {/* Main muted cream cozy card */}
      <form
        onSubmit={handleSubmit}
        className="paper-surface ink-border relative w-full max-w-lg px-6 pt-10 pb-7 sm:px-9 sm:pt-11 sm:pb-8 text-center animate-note-appear"
      >
        {/* Interactive greeting "Hola, ___" */}
        <div className="mx-auto max-w-md text-lg sm:text-xl leading-relaxed text-[#4b3c35]">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <label htmlFor="agent-name-input" className="font-semibold text-[#3a2e2b]" style={{ fontFamily: 'var(--font-display)' }}>
              Hola,
            </label>
            <input
              id="agent-name-input"
              type="text"
              maxLength={30}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (nameError) setNameError(false);
              }}
              placeholder="tu nombre aquí"
              className={`w-48 sm:w-56 rounded-xl border-2 px-3 py-1 text-center text-xl font-semibold transition-colors ${
                nameError
                  ? 'border-[#a45c54] bg-[#f4e4e0] text-[#783f39]'
                  : 'border-[#c5b093] bg-[#fffdf8] text-[#9c6553] focus:border-[#b57a67]'
              }`}
              style={{ fontFamily: 'var(--font-display)' }}
            />
            {trimmedName && <span className="font-semibold text-[#9c6553]">.</span>}
          </div>

          {nameError && (
            <p className="mt-1.5 text-sm font-bold text-[#9d5049]">
              Escribe el nombre con el que deseas ser llamado durante la misión.
            </p>
          )}

          <p className="mt-4 text-base sm:text-lg leading-snug text-[#5f4d43]">
            Un maletín ha desaparecido. Para poder encontrarlo necesitas descifrar notas con códigos matemáticos y ocho estancias para recorrer con tu libreta.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5">
          <InkButton
            type="button"
            variant="secondary"
            size="md"
            tiltAlt
            onClick={() => {
              audio.playPaper();
              setShowRules(true);
            }}
          >
            <BookOpen className="w-5 h-5" />
            Reglas del caso
          </InkButton>
          <InkButton type="submit" variant="gold" size="lg">
            <Play className="w-5 h-5 fill-current" />
            Comenzar
          </InkButton>
        </div>
      </form>

      {/* Cozy Rules Modal */}
      {showRules && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#283241]/55 p-4 backdrop-blur-[3px]"
          onClick={() => setShowRules(false)}
        >
          <div
            className="paper-surface ink-border relative w-full max-w-xl max-h-[85vh] overflow-y-auto parchment-scroll p-6 sm:p-8 text-left animate-note-appear"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b-2 border-[#3a2e2b]/15 pb-3">
              <div>
                <h2
                  className="text-2xl sm:text-3xl font-bold text-[#3a2e2b]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Reglas del caso
                </h2>
                <p className="text-base text-[#7a6456]">
                  Instrucciones para el agente novato
                </p>
              </div>
              <button
                type="button"
                aria-label="Cerrar reglas"
                onClick={() => {
                  audio.playClick();
                  setShowRules(false);
                }}
                className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#3a2e2b] bg-[#f4ebda] hover:bg-[#e9dcc4] text-[#3a2e2b]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5">
              {RULES_ITEMS.map((item, idx) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-2xl bg-[#f3ead6]/80 px-4 py-3"
                >
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-[#3a2e2b] bg-[#e2c58e] text-sm font-bold text-[#3a2e2b]"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {idx + 1}
                  </span>
                  <div>
                    <h3
                      className="text-lg font-semibold leading-snug text-[#3a2e2b]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-base sm:text-lg leading-snug text-[#5f4d43]">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex justify-end">
              <InkButton
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setShowRules(false)}
              >
                Cerrar
              </InkButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
