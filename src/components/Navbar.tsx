import { Check, Pencil, RotateCcw } from 'lucide-react';
import { OFFICIAL_LOGO_PATH } from '../data/characters';

export type PageView =
  | 'main'
  | 'world'
  | 'character'
  | 'interact'
  | 'custom'
  | 'shop';

interface NavbarProps {
  currentPage: PageView;
  onNavigate: (page: PageView) => void;
  editMode: boolean;
  onToggleEditMode: () => void;
  onResetAllCopy: () => void;
}

const NAV_ITEMS: { id: PageView; label: string }[] = [
  { id: 'main', label: 'Main' },
  { id: 'world', label: 'World' },
  { id: 'character', label: 'Characters' },
  { id: 'interact', label: 'Interact' },
  { id: 'custom', label: 'Custom' },
  { id: 'shop', label: 'Shop' },
];

export function Navbar({
  currentPage,
  onNavigate,
  editMode,
  onToggleEditMode,
  onResetAllCopy,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-white/15 bg-[#0A0A0C]">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 sm:gap-8 px-4 sm:px-8">
        <button
          type="button"
          onClick={() => onNavigate('main')}
          className="flex items-center shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9F93D]"
          aria-label="F-BOT 맨 위로 이동"
        >
          <img
            src={OFFICIAL_LOGO_PATH}
            alt="F-BOT 로고"
            referrerPolicy="no-referrer"
            className="h-9 sm:h-11 w-auto object-contain"
          />
        </button>

        <nav
          className="flex items-center gap-3 sm:gap-7 overflow-x-auto"
          aria-label="주요 메뉴"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 text-sm font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D9F93D] ${
                  isActive
                    ? 'text-[#D9F93D]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#D9F93D]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleEditMode}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
              editMode
                ? 'bg-[#D9F93D] text-[#0A0A0C]'
                : 'border border-white/25 bg-white/5 text-white hover:bg-white hover:text-[#0A0A0C]'
            }`}
          >
            {editMode ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>편집 완료</span>
              </>
            ) : (
              <>
                <Pencil className="h-3.5 w-3.5" />
                <span>글씨 편집</span>
              </>
            )}
          </button>
        </div>
      </div>

      {editMode && (
        <div className="border-t border-[#D9F93D]/30 bg-[#171910]">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-8 text-xs">
            <span className="font-medium text-[#D9F93D]">
              글씨 편집 모드 켜짐 — 점선으로 표시된 모든 문구·이름·설명·대사를 클릭해 직접 수정할 수 있습니다 (자동 저장)
            </span>
            <button
              type="button"
              onClick={onResetAllCopy}
              className="inline-flex items-center gap-1 border border-white/20 bg-black/40 px-2.5 py-1 text-[11px] font-semibold text-zinc-200 hover:border-white hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>기본 문구 복원</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
