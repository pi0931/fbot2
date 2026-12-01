import { ArrowRight, Sparkles } from 'lucide-react';
import {
  CharacterData,
  CharacterId,
  OFFICIAL_LOGO_PATH,
  SiteCopy,
} from '../data/characters';
import { ChevronStrip } from './ChevronStrip';
import { EditableText } from './EditableText';
import { PageView } from './Navbar';
import { ScrollReveal } from './ScrollReveal';

interface WorldviewPageProps {
  characters: CharacterData[];
  siteCopy: SiteCopy;
  editMode: boolean;
  customImages: Partial<Record<CharacterId, string>>;
  onSelectCharacter: (id: CharacterId, targetPage?: PageView) => void;
  onUpdateSiteCopy: (patch: Partial<SiteCopy>) => void;
}

export function WorldviewPage({
  characters,
  siteCopy,
  editMode,
  customImages,
  onSelectCharacter,
  onUpdateSiteCopy,
}: WorldviewPageProps) {
  return (
    <section
      id="world"
      className="w-full scroll-mt-16 border-b border-white/15 pb-16"
    >
      {/* Compact Worldview Header */}
      <div className="border-b border-white/15 bg-[#0A0A0C]">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16">
          <ScrollReveal direction="up">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <div className="mb-4 flex items-center gap-3">
                  <img
                    src={OFFICIAL_LOGO_PATH}
                    alt="F-BOT 공식 로고"
                    referrerPolicy="no-referrer"
                    className="h-8 w-auto object-contain"
                  />
                  <EditableText
                    value={siteCopy.worldKicker}
                    onChange={(val) => onUpdateSiteCopy({ worldKicker: val })}
                    editMode={editMode}
                    as="p"
                    className="font-mono text-xs font-bold tracking-widest text-[#D9F93D] uppercase"
                  />
                </div>

                <h1 className="font-display text-3xl font-black tracking-tight text-white sm:text-5xl text-balance">
                  <EditableText
                    value={siteCopy.worldTitle}
                    onChange={(val) => onUpdateSiteCopy({ worldTitle: val })}
                    editMode={editMode}
                    multiline
                    className="font-display text-3xl font-black tracking-tight text-white sm:text-5xl"
                  />
                </h1>
              </div>

              <div className="lg:col-span-5">
                <EditableText
                  value={siteCopy.worldLead}
                  onChange={(val) => onUpdateSiteCopy({ worldLead: val })}
                  editMode={editMode}
                  multiline
                  as="p"
                  className="text-sm leading-relaxed text-zinc-300 sm:text-base"
                />
              </div>
            </div>
          </ScrollReveal>

          {/* 3-Step Compact Lore Timeline */}
          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
            {siteCopy.loreChapters.map((chapter, idx) => (
              <ScrollReveal
                key={chapter.step}
                direction="up"
                delay={idx * 0.08}
              >
                <article className="h-full border border-white/12 bg-[#121216] p-6">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="font-mono text-xs font-bold text-[#D9F93D]">
                      CHAPTER {chapter.step}
                    </span>
                    <span className="font-mono text-[11px] text-zinc-500">
                      F-BOT ARCHIVE
                    </span>
                  </div>

                  <h2 className="mt-4 font-display text-xl font-black tracking-tight text-white">
                    <EditableText
                      value={chapter.title}
                      onChange={(val) =>
                        onUpdateSiteCopy({
                          loreChapters: siteCopy.loreChapters.map((c, i) =>
                            i === idx ? { ...c, title: val } : c
                          ),
                        })
                      }
                      editMode={editMode}
                    />
                  </h2>

                  <div className="mt-2.5">
                    <EditableText
                      value={chapter.body}
                      onChange={(val) =>
                        onUpdateSiteCopy({
                          loreChapters: siteCopy.loreChapters.map((c, i) =>
                            i === idx ? { ...c, body: val } : c
                          ),
                        })
                      }
                      editMode={editMode}
                      multiline
                      as="p"
                      className="text-sm leading-relaxed text-zinc-300"
                    />
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>

      {/* Featured Trio from the World */}
      <div className="mx-auto max-w-[1440px] px-4 pt-12 sm:px-8">
        <ScrollReveal direction="up">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <p className="font-mono text-xs font-bold tracking-widest text-zinc-400 uppercase">
                POPULAR UNITS · CT.01 / RB.02 / DG.03
              </p>
              <h2 className="mt-1 font-display text-2xl font-black tracking-tight text-white">
                <EditableText
                  value={siteCopy.worldNote}
                  onChange={(val) => onUpdateSiteCopy({ worldNote: val })}
                  editMode={editMode}
                />
              </h2>
            </div>
          </div>
        </ScrollReveal>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {characters.map((char, idx) => {
            const imgSrc = customImages[char.id] ?? char.image;
            return (
              <ScrollReveal
                key={char.id}
                direction="up"
                delay={idx * 0.08}
              >
                <article className="flex h-full flex-col justify-between border border-white/15 bg-[#121216] overflow-hidden transition-colors hover:border-white/40">
                  <div
                    onClick={() => onSelectCharacter(char.id, 'character')}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectCharacter(char.id, 'character');
                      }
                    }}
                    className="group flex h-64 items-center justify-center p-4 cursor-pointer"
                    style={{ backgroundColor: char.panelBg }}
                  >
                    <img
                      src={imgSrc}
                      alt={char.code}
                      referrerPolicy="no-referrer"
                      className="h-56 w-56 object-contain transition-transform duration-200 group-hover:scale-105"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between text-xs text-zinc-400">
                        <span className="font-mono font-bold text-[#D9F93D]">
                          {char.archetype}
                        </span>
                        <span>{char.role}</span>
                      </div>
                      <h3 className="mt-1 font-display text-2xl font-black text-white">
                        {char.code}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-zinc-300">
                        {char.description}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-white/10 pt-4">
                      <button
                        type="button"
                        onClick={() => onSelectCharacter(char.id, 'character')}
                        className="flex-1 inline-flex items-center justify-center gap-1 border border-white/20 bg-white/5 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-white hover:text-[#0A0A0C] cursor-pointer"
                      >
                        <span>상세 시트</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectCharacter(char.id, 'interact')}
                        className="flex-1 border border-white/20 bg-white/5 px-3 py-2 text-xs font-bold text-white transition-colors hover:border-[#D9F93D] hover:bg-[#D9F93D] hover:text-[#0A0A0C] cursor-pointer"
                      >
                        쓰다듬기
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectCharacter(char.id, 'custom')}
                        className="inline-flex items-center justify-center border border-white/20 px-3 py-2 text-xs font-bold text-zinc-300 transition-colors hover:border-white hover:text-white cursor-pointer"
                        aria-label={`${char.code} 커스텀 스튜디오로 이동`}
                        title="커스텀 스튜디오"
                      >
                        <Sparkles className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>

      <div className="mt-14">
        <ChevronStrip accentColor="#D9F93D" bgColor="#0A0A0C" />
      </div>
    </section>
  );
}
