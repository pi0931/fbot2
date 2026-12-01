export type CharacterId = 'ct01' | 'rb02' | 'ag03';

export type ExpressionKey = 'default' | 'happy' | 'angry' | 'blush' | 'dizzy';

export interface SwatchColor {
  name: string;
  hex: string;
}

export interface SheetCallout {
  id: string;
  label: string;
  detail: string;
  x: number;
  y: number;
}

export interface CharacterData {
  id: CharacterId;
  code: string;
  name: string;
  englishTitle: string;
  archetype: string;
  role: string;
  statusNote?: string;
  image: string;
  panelBg: string;
  panelText: string;
  accentColor: string;
  secondaryAccent: string;
  traits: string[];
  description: string;
  specs: {
    height: string;
    weight: string;
    weapon: string;
    specialty: string;
  };
  palette: SwatchColor[];
  callouts: SheetCallout[];
  dialogues: {
    pet: string[];
    poke: string[];
    expressions: Record<ExpressionKey, string>;
  };
}

export const OFFICIAL_LOGO_PATH = '/assets/aistudio/____________935b0b85.png';

export const CHARACTERS: CharacterData[] = [
  {
    id: 'ct01',
    code: 'CT.01',
    name: 'CT.01',
    englishTitle: 'UNIT 01 · SNIPER',
    archetype: '냉철한 저격수',
    role: '원거리 스나이퍼',
    image: '/assets/aistudio/_____________98606594.png',
    panelBg: '#D63326',
    panelText: '#FAFAFA',
    accentColor: '#EF4444',
    secondaryAccent: '#18181B',
    traits: ['무심한 침착함', '정밀 저격형', '시민 인기 최상위권'],
    description:
      '게이트에서 출현한 괴수들을 원거리에서 단숨에 제압하는 고양이 타입 F-BOT입니다. 무심한 표정과 작은 체구 덕분에 시민들 사이에서 쿨한 매력으로 인기가 높으며, 고글을 내리는 순간 정확한 저격이 시작됩니다.',
    specs: {
      height: '138 mm',
      weight: '240 g',
      weapon: 'MK-II 전술 라이플',
      specialty: '야간 투시 · 정밀 사격',
    },
    palette: [
      { name: '차콜 바디', hex: '#43444A' },
      { name: '시그널 레드', hex: '#D63326' },
      { name: '택티컬 블랙', hex: '#18181D' },
      { name: '메탈 실버', hex: '#A1A1AA' },
      { name: '스틸 아이보리', hex: '#F4F4F5' },
    ],
    callouts: [
      {
        id: 'c1',
        label: '전술 고글 & 링',
        detail: '귀 피어싱 2연 링과 결합된 야간 투시 고글 스트랩',
        x: 68,
        y: 26,
      },
      {
        id: 'c2',
        label: '다이아몬드 적안',
        detail: '타겟 락온 시 선명하게 빛나는 붉은 마름모 동공',
        x: 34,
        y: 48,
      },
      {
        id: 'c3',
        label: '컴팩트 라이플',
        detail: '소음기가 장착된 단축형 전술 스나이퍼 카빈',
        x: 42,
        y: 72,
      },
      {
        id: 'c4',
        label: '박쥐형 꼬리',
        detail: '균형 유지와 은밀한 이동을 돕는 톱니형 꼬리 실루엣',
        x: 78,
        y: 66,
      },
    ],
    dialogues: {
      pet: [
        '…고글 위를 만지는 건 괜찮아. 시야만 가리지 마.',
        '나쁘지 않은 손길이군. 다음 출동 전까지만 허용하지.',
        '팬들이 자꾸 만지려 해서 곤란하다니까… 뭐, 너는 예외야.',
      ],
      poke: [
        '방아쇠에 손가락 걸려 있어. 조심해.',
        '이봐, 총구 앞은 위험하다고.',
        '집중 흐트러뜨리지 마. 게이트 반응을 놓치잖아.',
      ],
      expressions: {
        default: '작전 대기 중. 지시를 내려.',
        happy: '…흥, 꽤 마음에 드는데.',
        angry: '선 넘지 마. 경고는 한 번뿐이야.',
        blush: '…뭘 그렇게 쳐다봐. 귀 끝이 좀 뜨거울 뿐이야.',
        dizzy: '센서 오차 발생… 잠깐만 숨 고르자.',
      },
    },
  },
  {
    id: 'rb02',
    code: 'RB.02',
    name: 'RB.02',
    englishTitle: 'UNIT 02 · SPEED',
    archetype: '예민한 토끼',
    role: '근접 스피드 어태커',
    image: '/assets/aistudio/__________87de014d.png',
    panelBg: '#83E5F0',
    panelText: '#0A0A0C',
    accentColor: '#D642F0',
    secondaryAccent: '#7EE8F5',
    traits: ['까칠함', '스피드형', '양손 단검 사용'],
    description:
      '긴 귀만큼이나 신경이 예민하고 까칠하지만, 귀여운 비니 스타일 덕분에 팬덤이 두터운 스피드형 F-BOT입니다. 괴수들이 도심에 나타나면 양손 단검으로 순식간에 적의 빈틈을 파고듭니다.',
    specs: {
      height: '154 mm',
      weight: '195 g',
      weapon: '트윈 사이버 단검',
      specialty: '초고속 기동 · 근접 난전',
    },
    palette: [
      { name: '스노우 화이트', hex: '#F6F4FA' },
      { name: '소프트 핑크', hex: '#EBADD6' },
      { name: '아이스 시안', hex: '#7EE8F5' },
      { name: '애시드 마젠타', hex: '#D642F0' },
      { name: '비니 차콜', hex: '#2D2D32' },
    ],
    callouts: [
      {
        id: 'r1',
        label: 'RB.02 니트 비니',
        detail: '시안·마젠타 트리플 라인과 유닛 코드 자수가 들어간 비니',
        x: 72,
        y: 44,
      },
      {
        id: 'r2',
        label: 'X · O 이색 동공',
        detail: '좌우 비대칭 네온 마킹으로 감정 변화를 드러내는 눈',
        x: 34,
        y: 66,
      },
      {
        id: 'r3',
        label: '트윈 사이버 단검',
        detail: '시안·퍼플 코어가 각각 탑재된 양손 경량 대거',
        x: 70,
        y: 82,
      },
      {
        id: 'r4',
        label: '하이 롱 이어',
        detail: '작은 소리도 놓치지 않는 대형 토끼 귀 실루엣',
        x: 30,
        y: 22,
      },
    ],
    dialogues: {
      pet: [
        '야! 귀 만지지 말라고 몇 번을 말해… 진짜 찌른다?',
        '…잠깐, 비니 벗겨지잖아. 살살 하든가!',
        '인기 많아서 귀찮아 죽겠는데, 너까지 왜 이래… 흥.',
      ],
      poke: [
        '아 진짜! 왜 자꾸 쿡쿡 찌르는 건데?!',
        '단검 날 세워둔 거 안 보여? 1초 줄 테니까 손 치워.',
        '나 지금 예민하다고. 건들지 마.',
      ],
      expressions: {
        default: '뭘 봐? 할 말 없으면 저리 가.',
        happy: '칫… 뭐, 오늘만 특별히 기분 좋게 넘어가 줄게.',
        angry: '아 진짜 열받네. 지금 장난해?!',
        blush: '뭐, 뭐야…! 갑자기 쓰다듬고 난리야…!',
        dizzy: '으윽… 너무 빠르게 돌았나. 세상이 빙글거리네.',
      },
    },
  },
  {
    id: 'ag03',
    code: 'DG.03',
    name: 'DG.03',
    englishTitle: 'UNIT 03 · SUPPORT',
    archetype: '나른한 수호천사 강아지',
    role: '서포트 & 실드',
    statusNote: '원형 스컬프트 다듬기 진행 중',
    image: '/assets/aistudio/_____________06473334.png',
    panelBg: '#ECE077',
    panelText: '#0A0A0C',
    accentColor: '#F5B70A',
    secondaryAccent: '#E63928',
    traits: ['수줍은 하트 눈', '비행 서포트형', '시민 안심 마스코트'],
    description:
      '축 처진 귀와 헤일로를 지닌 강아지 타입 F-BOT입니다. 보기만 해도 마음이 놓이는 부드러운 외형 덕분에 어린아이부터 어른까지 모두에게 사랑받는 인기 유닛이며, 위기 순간엔 방패와 날개로 인간들을 가장 먼저 감싸 지킵니다.',
    specs: {
      height: '132 mm',
      weight: '210 g',
      weapon: '라이트 실드 & 헤일로',
      specialty: '시민 보호 · 비행 호위',
    },
    palette: [
      { name: '크림 화이트', hex: '#FAF8F0' },
      { name: '버터 옐로우', hex: '#F3D458' },
      { name: '하트 크림슨', hex: '#E63928' },
      { name: '잉크 블랙', hex: '#18181B' },
      { name: '소프트 블러시', hex: '#FCA5A5' },
    ],
    callouts: [
      {
        id: 'a1',
        label: '그라데이션 헤일로',
        detail: '레드에서 옐로우로 이어지는 발광 천사 고리',
        x: 56,
        y: 12,
      },
      {
        id: 'a2',
        label: '드롭 투톤 이어',
        detail: '끝단에 버터 옐로우 컬러가 물든 폭신한 처진 강아지 귀',
        x: 20,
        y: 44,
      },
      {
        id: 'a3',
        label: '하트 동공 & 홍조',
        detail: '수줍음과 애정이 드러나는 노란 하트 눈빛',
        x: 46,
        y: 52,
      },
      {
        id: 'a4',
        label: '레이어드 윙 실드',
        detail: '방어막 전개가 가능한 이중 깃털 날개와 팔 방패',
        x: 74,
        y: 74,
      },
    ],
    dialogues: {
      pet: [
        '흐으… 귀가 간질간질해요… 조금만 더 쓰다듬어 주세요.',
        '사람들이 저를 보고 안심할 때마다 헤일로가 따뜻해져요…',
        '이렇게 다정하게 대해주시면 저, 꼼짝도 못 하겠어요…',
      ],
      poke: [
        '히익! 깜짝이야… 저, 잘못한 거 있나요?',
        '방패 들기 전에 살살 불러주세요…',
        '볼이 말랑해서 자꾸 누르시는 거죠…?',
      ],
      expressions: {
        default: '오늘도 다들 다치지 않게 지켜드릴게요…',
        happy: '헤헤, 같이 있으니까 마음이 놓여요!',
        angry: '모, 못된 괴수랑 장난은 금지예요! (단호)',
        blush: '아… 그렇게 가까이서 보지 마세요… 부끄러워요…',
        dizzy: '하늘에서 너무 뱅글뱅글 돌았나 봐요… 어지러워요…',
      },
    },
  },
];

export const EXPRESSION_META: {
  key: ExpressionKey;
  label: string;
  shortDesc: string;
}[] = [
  { key: 'default', label: '기본', shortDesc: '오리지널 표정' },
  { key: 'happy', label: '기쁨', shortDesc: '반짝임 & 미소' },
  { key: 'angry', label: '화남', shortDesc: '짜증 마크 & 다크 무드' },
  { key: 'blush', label: '수줍음', shortDesc: '홍조 & 하트 반응' },
  { key: 'dizzy', label: '어지러움', shortDesc: '핑글 눈 & 땀방울' },
];

export interface LoreChapter {
  step: string;
  title: string;
  body: string;
}

export interface SiteCopy {
  seriesKicker: string;
  mainHelperText: string;
  brandOverviewKicker: string;
  brandOverviewTitle: string;
  brandOverviewDescription: string;
  worldKicker: string;
  worldTitle: string;
  worldLead: string;
  worldNote: string;
  loreChapters: LoreChapter[];
  turntableTitle: string;
  turntableSubtitle: string;
  sheetTitle: string;
  sheetSubtitle: string;
  interactTitle: string;
  interactSubtitle: string;
  shopTitle: string;
  shopSubtitle: string;
}

export const DEFAULT_SITE_COPY: SiteCopy = {
  seriesKicker: 'CUTE & FIGHT SERIES',
  mainHelperText: '캐릭터 카드를 클릭하면 시트·턴테이블 상세 영역으로 이동합니다',
  brandOverviewKicker: 'F-BOT WORLDVIEW',
  brandOverviewTitle: '외형이 귀여워야 누구든 안심할 것이다.',
  brandOverviewDescription:
    '어느 날 열린 게이트와 지구를 침략해 인간들을 위협하는 괴수들. 인류는 살아남기 위해 괴수에 맞서는 전투 로봇을 만들었고, 그 공포 속에서도 누구나 안심할 수 있도록 귀여운 외형으로 빚어낸 F-BOT 프로젝트가 탄생했습니다.',
  worldKicker: 'PROJECT F-BOT · WORLD ARCHIVE',
  worldTitle: '괴수의 침략에 맞선 귀여운 전투 로봇, F-BOT 프로젝트',
  worldLead:
    '어느 날 열린 게이트와 지구에 침략하여 인간들을 위협하는 괴수들. 인간들은 살아남기 위해 그에 맞서는 전투 로봇들을 만들게 된다.',
  worldNote: 'F-BOT 프로젝트에서 탄생해 가장 큰 인기를 누리는 주요 유닛 3명 — CT.01 · RB.02 · DG.03',
  loreChapters: [
    {
      step: '01',
      title: '게이트 개방과 괴수의 침략',
      body: '어느 날 갑자기 열린 차원 게이트 너머에서 정체불명의 괴수들이 나타나 지구를 침략하며 인간들을 위협하기 시작했습니다.',
    },
    {
      step: '02',
      title: '안심을 주는 귀여운 전투 로봇',
      body: '인류는 살아남기 위해 괴수에 맞서는 전투 로봇을 개발했습니다. 전장에서도 시민들이 공포 대신 안심할 수 있도록 “외형이 귀여워야 한다”는 아이디어에서 탄생했습니다.',
    },
    {
      step: '03',
      title: '인기 최상위 주요 캐릭터 3명',
      body: 'F-BOT 프로젝트에서 수많은 기체 중에서도 압도적인 활약과 매력으로 큰 인기를 얻고 있는 핵심 멤버가 바로 CT.01, RB.02, DG.03입니다.',
    },
  ],
  turntableTitle: '인터랙티브 턴테이블',
  turntableSubtitle:
    '스테이지를 좌우로 드래그하거나 각도 버튼을 눌러 360° 입체 원근 회전을 확인하세요. 측면/후면 이미지가 준비되면 각도별로 바로 올려 테스트할 수 있습니다.',
  sheetTitle: '캐릭터 설정 시트',
  sheetSubtitle:
    '번호 핀을 클릭하면 파츠별 디테일 설명을 확인할 수 있습니다. 별도로 제작한 시트 이미지가 있다면 불러와서 배치해 보세요.',
  interactTitle: '쓰다듬기 & 표정 상호작용',
  interactSubtitle:
    '캐릭터 위에서 마우스를 문지르면 쓰다듬어지고 대사가 나옵니다. 캐릭터를 클릭하면 표정이 순서대로 바뀝니다.',
  shopTitle: 'F-BOT 굿즈 샵',
  shopSubtitle:
    '피규어와 아크릴·패션 굿즈를 둘러보고 오른쪽 아래 장바구니에 담아보세요. 굿즈 이미지는 슬롯에서 바로 추가할 수 있습니다.',
};

export type GoodsCategory = 'all' | 'figure' | 'acrylic' | 'apparel';

export interface GoodsItem {
  id: string;
  unitLabel: string;
  category: Exclude<GoodsCategory, 'all'>;
  categoryLabel: string;
  name: string;
  description: string;
  price: number;
  accentColor: string;
}

export const DEFAULT_GOODS: GoodsItem[] = [
  {
    id: 'goods-ct01-figure',
    unitLabel: 'CT.01',
    category: 'figure',
    categoryLabel: '피규어',
    name: 'CT.01 아트 토이 피규어',
    description: '전술 고글과 라이플 파츠가 포함된 138mm 소프트 바이닐 피규어',
    price: 48000,
    accentColor: '#D63326',
  },
  {
    id: 'goods-rb02-figure',
    unitLabel: 'RB.02',
    category: 'figure',
    categoryLabel: '피규어',
    name: 'RB.02 아트 토이 피규어',
    description: '니트 비니 질감과 트윈 단검 디테일을 살린 154mm 피규어',
    price: 48000,
    accentColor: '#83E5F0',
  },
  {
    id: 'goods-dg03-figure',
    unitLabel: 'DG.03',
    category: 'figure',
    categoryLabel: '피규어',
    name: 'DG.03 아트 토이 피규어',
    description: '그라데이션 헤일로와 레이어드 날개 파츠가 돋보이는 132mm 피규어',
    price: 48000,
    accentColor: '#ECE077',
  },
  {
    id: 'goods-trio-keyring',
    unitLabel: 'F-BOT',
    category: 'acrylic',
    categoryLabel: '아크릴 · 키링',
    name: 'F-BOT 트리오 아크릴 키링 세트',
    description: 'CT.01, RB.02, DG.03 3종 양면 코팅 아크릴 키링 패키지',
    price: 18000,
    accentColor: '#D9F93D',
  },
  {
    id: 'goods-rb02-beanie',
    unitLabel: 'RB.02',
    category: 'apparel',
    categoryLabel: '의류 · 잡화',
    name: 'RB.02 스트라이프 니트 비니',
    description: '시안·마젠타 트리플 라인과 자수 코드가 들어간 데일리 비니',
    price: 34000,
    accentColor: '#D642F0',
  },
  {
    id: 'goods-sticker-pack',
    unitLabel: 'F-BOT',
    category: 'acrylic',
    categoryLabel: '아크릴 · 키링',
    name: 'CUTE & FIGHT 홀로그램 스티커 팩',
    description: 'F-BOT 공식 로고와 3인 SD 일러스트 방수 리무버블 스티커 8매',
    price: 9000,
    accentColor: '#D9F93D',
  },
];
