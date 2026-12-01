import { useEffect, useRef, useState } from 'react';
import {
  CHARACTERS,
  CharacterData,
  CharacterId,
  DEFAULT_GOODS,
  DEFAULT_SITE_COPY,
  GoodsItem,
  OFFICIAL_LOGO_PATH,
  SiteCopy,
} from './data/characters';
import { Navbar, PageView } from './components/Navbar';
import { MainShowcase } from './components/MainShowcase';
import { WorldviewPage } from './components/WorldviewPage';
import { CharacterDetail } from './components/CharacterDetail';
import { InteractStage } from './components/InteractStage';
import { CustomStudio } from './components/CustomStudio';
import { GoodsShop } from './components/GoodsShop';
import { CartEntry, FloatingCart } from './components/FloatingCart';

const STORAGE_CHARS_KEY = 'fbot_characters_v3';
const STORAGE_COPY_KEY = 'fbot_site_copy_v3';
const STORAGE_GOODS_KEY = 'fbot_goods_v1';
const SECTION_ORDER: PageView[] = [
  'main',
  'world',
  'character',
  'interact',
  'custom',
  'shop',
];

function loadSavedCharacters(): CharacterData[] {
  try {
    const raw = localStorage.getItem(STORAGE_CHARS_KEY);
    if (!raw) return CHARACTERS;
    const parsed = JSON.parse(raw) as CharacterData[];
    if (Array.isArray(parsed) && parsed.length === CHARACTERS.length) {
      return parsed;
    }
  } catch {
    // fallback to defaults
  }
  return CHARACTERS;
}

function loadSavedSiteCopy(): SiteCopy {
  try {
    const raw = localStorage.getItem(STORAGE_COPY_KEY);
    if (!raw) return DEFAULT_SITE_COPY;
    return { ...DEFAULT_SITE_COPY, ...(JSON.parse(raw) as Partial<SiteCopy>) };
  } catch {
    return DEFAULT_SITE_COPY;
  }
}

function loadSavedGoods(): GoodsItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_GOODS_KEY);
    if (!raw) return DEFAULT_GOODS;
    const parsed = JSON.parse(raw) as GoodsItem[];
    if (Array.isArray(parsed) && parsed.length === DEFAULT_GOODS.length) {
      return parsed;
    }
  } catch {
    // fallback to defaults
  }
  return DEFAULT_GOODS;
}

export default function App() {
  const [activeSection, setActiveSection] = useState<PageView>('main');
  const [selectedCharacterId, setSelectedCharacterId] =
    useState<CharacterId>('rb02');
  const [customImages, setCustomImages] = useState<
    Partial<Record<CharacterId, string>>
  >({});

  const [editMode, setEditMode] = useState<boolean>(false);
  const [characters, setCharacters] = useState<CharacterData[]>(loadSavedCharacters);
  const [siteCopy, setSiteCopy] = useState<SiteCopy>(loadSavedSiteCopy);
  const [goods, setGoods] = useState<GoodsItem[]>(loadSavedGoods);
  const [goodsImages, setGoodsImages] = useState<Partial<Record<string, string>>>({});
  const [cart, setCart] = useState<CartEntry[]>([]);

  const isProgrammaticScroll = useRef<boolean>(false);
  const scrollTimer = useRef<number | null>(null);
  const rafLock = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CHARS_KEY, JSON.stringify(characters));
    } catch {
      // ignore storage quota errors
    }
  }, [characters]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_COPY_KEY, JSON.stringify(siteCopy));
    } catch {
      // ignore storage quota errors
    }
  }, [siteCopy]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_GOODS_KEY, JSON.stringify(goods));
    } catch {
      // ignore storage quota errors
    }
  }, [goods]);

  useEffect(() => {
    const computeActive = () => {
      rafLock.current = null;
      if (isProgrammaticScroll.current) return;

      const scrollBottom = window.scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      if (docHeight - scrollBottom < 48) {
        setActiveSection((prev) => (prev === 'shop' ? prev : 'shop'));
        return;
      }

      const probeY = window.scrollY + 140;
      let current: PageView = 'main';
      for (const id of SECTION_ORDER) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= probeY) {
          current = id;
        }
      }
      setActiveSection((prev) => (prev === current ? prev : current));
    };

    const onScrollOrResize = () => {
      if (rafLock.current !== null) return;
      rafLock.current = window.requestAnimationFrame(computeActive);
    };

    computeActive();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      if (rafLock.current !== null) {
        window.cancelAnimationFrame(rafLock.current);
      }
    };
  }, []);

  const handleNavigate = (sectionId: PageView) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (!el) return;

    isProgrammaticScroll.current = true;
    if (scrollTimer.current) window.clearTimeout(scrollTimer.current);
    scrollTimer.current = window.setTimeout(() => {
      isProgrammaticScroll.current = false;
    }, 750);

    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectCharacter = (id: CharacterId, targetSection?: PageView) => {
    setSelectedCharacterId(id);
    if (targetSection) {
      handleNavigate(targetSection);
    }
  };

  const handleUploadCustomImage = (id: CharacterId, dataUrl: string) => {
    setCustomImages((prev) => ({
      ...prev,
      [id]: dataUrl,
    }));
  };

  const handleUpdateCharacter = (
    id: CharacterId,
    updater: (prev: CharacterData) => CharacterData
  ) => {
    setCharacters((prevList) =>
      prevList.map((item) => (item.id === id ? updater(item) : item))
    );
  };

  const handleUpdateSiteCopy = (patch: Partial<SiteCopy>) => {
    setSiteCopy((prev) => ({ ...prev, ...patch }));
  };

  const handleUploadGoodsImage = (id: string, dataUrl: string) => {
    setGoodsImages((prev) => ({
      ...prev,
      [id]: dataUrl,
    }));
  };

  const handleUpdateGoods = (
    id: string,
    updater: (prev: GoodsItem) => GoodsItem
  ) => {
    setGoods((prevList) =>
      prevList.map((item) => (item.id === id ? updater(item) : item))
    );
  };

  const handleAddToCart = (item: GoodsItem) => {
    setCart((prev) => {
      const existing = prev.find((e) => e.item.id === item.id);
      if (existing) {
        return prev.map((e) =>
          e.item.id === item.id ? { ...e, quantity: e.quantity + 1 } : e
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
  };

  const handleUpdateCartQuantity = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((e) =>
          e.item.id === id ? { ...e, quantity: e.quantity + delta } : e
        )
        .filter((e) => e.quantity > 0)
    );
  };

  const handleRemoveCartItem = (id: string) => {
    setCart((prev) => prev.filter((e) => e.item.id !== id));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleResetAllCopy = () => {
    setCharacters(CHARACTERS);
    setSiteCopy(DEFAULT_SITE_COPY);
    setGoods(DEFAULT_GOODS);
    try {
      localStorage.removeItem(STORAGE_CHARS_KEY);
      localStorage.removeItem(STORAGE_COPY_KEY);
      localStorage.removeItem(STORAGE_GOODS_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0A0A0C] text-[#FAFAFA]">
      <Navbar
        currentPage={activeSection}
        onNavigate={handleNavigate}
        editMode={editMode}
        onToggleEditMode={() => setEditMode((m) => !m)}
        onResetAllCopy={handleResetAllCopy}
      />

      <main className="flex-1">
        <MainShowcase
          characters={characters}
          siteCopy={siteCopy}
          editMode={editMode}
          customImages={customImages}
          onSelectCharacter={handleSelectCharacter}
          onUpdateCharacter={handleUpdateCharacter}
          onUpdateSiteCopy={handleUpdateSiteCopy}
        />

        <WorldviewPage
          characters={characters}
          siteCopy={siteCopy}
          editMode={editMode}
          customImages={customImages}
          onSelectCharacter={handleSelectCharacter}
          onUpdateSiteCopy={handleUpdateSiteCopy}
        />

        <CharacterDetail
          characters={characters}
          siteCopy={siteCopy}
          editMode={editMode}
          selectedId={selectedCharacterId}
          customImages={customImages}
          onSelectId={setSelectedCharacterId}
          onUploadCustomImage={handleUploadCustomImage}
          onUpdateCharacter={handleUpdateCharacter}
          onUpdateSiteCopy={handleUpdateSiteCopy}
          onNavigate={handleNavigate}
        />

        <InteractStage
          characters={characters}
          siteCopy={siteCopy}
          editMode={editMode}
          selectedId={selectedCharacterId}
          customImages={customImages}
          onSelectId={setSelectedCharacterId}
          onUpdateCharacter={handleUpdateCharacter}
          onUpdateSiteCopy={handleUpdateSiteCopy}
        />

        <CustomStudio
          characters={characters}
          selectedId={selectedCharacterId}
          customImages={customImages}
          onSelectId={setSelectedCharacterId}
        />

        <GoodsShop
          goods={goods}
          goodsImages={goodsImages}
          siteCopy={siteCopy}
          editMode={editMode}
          onAddToCart={handleAddToCart}
          onUploadGoodsImage={handleUploadGoodsImage}
          onUpdateGoods={handleUpdateGoods}
          onUpdateSiteCopy={handleUpdateSiteCopy}
        />
      </main>

      <footer className="border-t border-white/10 bg-[#0A0A0C] py-8 pb-24 sm:pb-16">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 sm:px-8 text-xs text-zinc-500">
          <div className="flex items-center gap-3">
            <img
              src={OFFICIAL_LOGO_PATH}
              alt="F-BOT 로고"
              referrerPolicy="no-referrer"
              className="h-7 w-auto object-contain"
            />
            <span aria-hidden="true">·</span>
            <span>CUTE &amp; FIGHT Character Archive</span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {characters.map((char) => (
              <button
                key={char.id}
                type="button"
                onClick={() => handleSelectCharacter(char.id, 'character')}
                className="font-mono text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                {char.code}
              </button>
            ))}
          </div>
        </div>
      </footer>

      <FloatingCart
        entries={cart}
        goodsImages={goodsImages}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
      />
    </div>
  );
}
