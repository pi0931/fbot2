import { useState } from 'react';
import { ArrowUpRight, Play, Pause } from 'lucide-react';
import {
  CharacterData,
  CharacterId,
  OFFICIAL_LOGO_PATH,
  SiteCopy,
} from '../data/characters';
import { ChevronStrip } from './ChevronStrip';
import { EditableText } from './EditableText';
import { PageView } from './Navbar';

type MotionPreset = 'float' | 'bounce' | 'dance' | 'paused';

interface MainShowcaseProps {
  characters: CharacterData[];
  siteCopy: SiteCopy;
  editMode: boolean;
  customImages: Partial<Record<CharacterId, string>>;
  onSelectCharacter: (id: CharacterId, targetPage?: PageView) => void;
  onUpdateCharacter: (
    id: CharacterId,
    updater: (prev: CharacterData) => CharacterData
  ) => void;
  onUpdateSiteCopy: (patch: Partial<SiteCopy>) => void;
}

const MOTION_PRESETS: { id: MotionPreset; label: string }[] = [
  { id: 'float', label: '부유 호흡' },
  { id: 'bounce', label: '전투 바운스' },
  { id: 'dance', label: '싱크 댄스' },
  { id: 'paused', label: '정지' },
];

export function MainShowcase({
  characters,
  siteCopy,
  editMode,
  customImages,
  onSelectCharacter,
  onUpdateCharacter,
  onUpdateSiteCopy,
}: MainShowcaseProps) {
  const [motionPreset, setMotionPreset] = useState<MotionPreset>('float');
  const [hoveredId, setHoveredId] = useState<CharacterId | null>(null);

  const getMotionClass = () => {
    switch (motionPreset) {
      case 'float':
        return 'animate-fbot-float';
      case 'bounce':
        return 'animate-fbot-bounce';
      case 'dance':
        return 'animate-fbot-dance';
      case 'paused':
      default:
        return '';
    }
  };

  return (
    <section id="main" className="w-full scroll-mt-16">
      {/* Studio Motion Control Strip */}
      <div className="border-b border-white/10 bg-[#0F0F13]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <EditableText
              value={siteCopy.seriesKicker}
              onChange={(val) => onUpdateSiteCopy({ seriesKicker: val })}
              editMode={editMode}
              className="font-mono text-xs font-bold tracking-widest text-[#D9F93D] uppercase"
            />
            <span className="text-zinc-600" aria-hidden="true">
              /
            </span>
            <EditableText
              value={siteCopy.mainHelperText}
              onChange={(val) => onUpdateSiteCopy({ mainHelperText: val })}
              editMode={editMode}
              as="p"
              className="text-xs text-zinc-400"
            />
          </div>

          <div
            className="flex items-center gap-1 bg-[#18181F] p-1 border border-white/10"
            role="group"
            aria-label="세 캐릭터 동시 모션 선택"
          >
            <span className="px-2.5 text-[11px] font-medium text-zinc-400 whitespace-nowrap shrink-0 flex items-center gap-1.5">
              {motionPreset === 'paused' ? (
                <Pause className="h-3 w-3 text-zinc-400" />
              ) : (
                <Play className="h-3 w-3 text-[#D9F93D]" />
              )}
              동시 모션
            </span>
            {MOTION_PRESETS.map((preset) => {
              const active = motionPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setMotionPreset(preset.id)}
                  className={`px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D9F93D] ${
                    active
                      ? 'bg-[#D9F93D] text-[#0A0A0C]'
                      : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3-Panel Color-Blocked Main Stage */}
      <div className="relative w-full border-b border-white/15">
        {/* Centered Floating Official Logo Mark on Center Panel */}
        <div
          className="pointer-events-none hidden md:flex absolute top-5 left-1/2 z-30 -translate-x-1/2 items-center justify-center"
          aria-hidden="true"
        >
          <img
            src={OFFICIAL_LOGO_PATH}
            alt=""
            className="h-20 lg:h-24 w-auto object-contain"
          />
        </div>

        <div className="grid min-h-[600px] grid-cols-1 md:grid-cols-3 lg:h-[calc(100vh-136px)] lg:min-h-[640px] lg:max-h-[860px]">
          {characters.map((char, index) => {
            const isHovered = hoveredId === char.id;
            const isDimmed = hoveredId !== null && !isHovered;
            const imageSrc = customImages[char.id] ?? char.image;
            const isLightPanel = char.panelText !== '#FAFAFA';

            return (
              <div
                key={char.id}
                onMouseEnter={() => setHoveredId(char.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => {
                  if (!editMode) {
                    onSelectCharacter(char.id, 'character');
                  }
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (!editMode && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onSelectCharacter(char.id, 'character');
                  }
                }}
                aria-label={`${char.code} 상세 페이지 보기`}
                className="group relative flex flex-col justify-between overflow-hidden border-b md:border-b-0 md:border-r last:border-r-0 border-black/20 p-6 sm:p-8 text-left cursor-pointer focus-visible:outline-4 focus-visible:outline-inset focus-visible:outline-white"
                style={{
                  backgroundColor: char.panelBg,
                  color: char.panelText,
                }}
              >
                {/* Safe Opacity Scrim on Dimmed Panels (No filter flicker) */}
                <div
                  className={`pointer-events-none absolute inset-0 z-10 bg-black transition-opacity duration-200 ${
                    isDimmed ? 'opacity-15' : 'opacity-0'
                  }`}
                  aria-hidden="true"
                />

                {/* Top Header inside Panel */}
                <div className="relative z-20 flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="font-mono text-xs font-bold tracking-wider opacity-85">
                      UNIT 0{index + 1}
                    </div>
                    <h2 className="mt-1 font-display text-3xl sm:text-4xl font-black tracking-tight">
                      <EditableText
                        value={char.code}
                        onChange={(val) =>
                          onUpdateCharacter(char.id, (prev) => ({
                            ...prev,
                            code: val,
                            name: val,
                          }))
                        }
                        editMode={editMode}
                        darkSurface={!isLightPanel}
                        className="font-display text-3xl sm:text-4xl font-black tracking-tight"
                      />
                    </h2>
                    <div className="mt-0.5">
                      <EditableText
                        value={char.archetype}
                        onChange={(val) =>
                          onUpdateCharacter(char.id, (prev) => ({
                            ...prev,
                            archetype: val,
                          }))
                        }
                        editMode={editMode}
                        darkSurface={!isLightPanel}
                        as="p"
                        className="text-sm font-semibold opacity-85"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectCharacter(char.id, 'character');
                    }}
                    aria-label={`${char.code} 상세 보기`}
                    className="inline-flex h-10 w-10 items-center justify-center border transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0 cursor-pointer"
                    style={{
                      borderColor:
                        char.panelText === '#FAFAFA'
                          ? 'rgba(255,255,255,0.4)'
                          : 'rgba(10,10,12,0.35)',
                    }}
                  >
                    <ArrowUpRight className="h-5 w-5" />
                  </button>
                </div>

                {/* Animated Character Figure (Clean GPU transform without CSS filter flicker) */}
                <div className="relative z-10 my-2 flex flex-1 items-center justify-center">
                  <div className="relative flex w-full items-center justify-center transition-transform duration-200 ease-out group-hover:scale-105">
                    <div
                      className="pointer-events-none absolute -bottom-2 h-6 w-52 rounded-full bg-black/25 blur-sm"
                      aria-hidden="true"
                    />

                    <div
                      className={getMotionClass()}
                      style={{
                        animationDelay: `${index * 260}ms`,
                      }}
                    >
                      <img
                        src={imageSrc}
                        alt={`${char.code} 캐릭터 아트워크`}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="h-[320px] w-[320px] sm:h-[370px] sm:w-[370px] lg:h-[420px] lg:w-[420px] max-w-full object-contain select-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Bottom Panel Action & Palette Preview */}
                <div
                  className="relative z-20 flex items-end justify-between gap-4 border-t pt-4"
                  style={{
                    borderColor:
                      char.panelText === '#FAFAFA'
                        ? 'rgba(255,255,255,0.22)'
                        : 'rgba(10,10,12,0.16)',
                  }}
                >
                  <div className="flex items-center gap-1.5" aria-label="대표 컬러">
                    {char.palette.slice(0, 4).map((sw) => (
                      <span
                        key={sw.hex}
                        className="h-4 w-4 rounded-full border border-black/25"
                        style={{ backgroundColor: sw.hex }}
                        title={sw.name}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectCharacter(char.id, 'character');
                    }}
                    className="font-mono text-xs font-bold tracking-wider uppercase hover:underline cursor-pointer"
                  >
                    시트 &amp; 턴테이블 열기
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <ChevronStrip accentColor="#D9F93D" bgColor="#0A0A0C" />
    </section>
  );
}
