import type { AssistantMode } from '@/features/assistant/types';
import type { Locale } from '@/i18n/types';

export interface WelcomeSuggestion {
  label: string;
  message: string;
}

const GREETINGS: Record<Locale, (name: string) => string> = {
  en: (name) => `Hi, ${name} — how can we help today?`,
  ko: (name) => `안녕하세요, ${name}님 — 오늘 무엇을 도와드릴까요?`,
  id: (name) => `Hai, ${name} — ada yang bisa kami bantu hari ini?`,
};

const GENERATIVE_GREETINGS: Record<Locale, (name: string) => string> = {
  en: (name) => `Hi, ${name} — tell me what to change on the page.`,
  ko: (name) => `안녕하세요, ${name}님 — 페이지에서 바꿀 내용을 말해 주세요.`,
  id: (name) => `Hai, ${name} — bilang saja apa yang ingin diubah di halaman.`,
};

export const WELCOME_SUGGESTIONS: Record<Locale, WelcomeSuggestion[]> = {
  en: [
    {
      label: 'Cheapest picks',
      message: 'What are the cheapest products right now?',
    },
    {
      label: 'Beauty deals',
      message: 'Show me affordable beauty products',
    },
    {
      label: 'Gift ideas',
      message: 'Suggest gift ideas under $50',
    },
    {
      label: 'Top rated',
      message: 'What are the highest rated products?',
    },
  ],
  ko: [
    {
      label: '최저가 상품',
      message: '지금 가장 저렴한 상품을 보여줘',
    },
    {
      label: '뷰티 특가',
      message: '저렴한 뷰티 상품을 추천해줘',
    },
    {
      label: '선물 추천',
      message: '5만원 이하 선물 아이디어를 알려줘',
    },
    {
      label: '평점 높은 상품',
      message: '평점이 가장 높은 상품은 뭐야?',
    },
  ],
  id: [
    {
      label: 'Produk termurah',
      message: 'Apa produk termurah saat ini?',
    },
    {
      label: 'Promo kecantikan',
      message: 'Tunjukkan produk kecantikan yang terjangkau',
    },
    {
      label: 'Ide hadiah',
      message: 'Sarankan ide hadiah di bawah $50',
    },
    {
      label: 'Rating tertinggi',
      message: 'Apa produk dengan rating tertinggi?',
    },
  ],
};

export const GENERATIVE_WELCOME_SUGGESTIONS: Record<
  Locale,
  WelcomeSuggestion[]
> = {
  en: [
    {
      label: 'Sort cheapest',
      message: 'Sort search by price: low to high',
    },
    {
      label: 'Beauty under $50',
      message: 'Show beauty products under $50 on the search page',
    },
    {
      label: 'Go to cart',
      message: 'Take me to the cart page',
    },
    {
      label: 'Open search',
      message: 'Open the search page for laptops',
    },
  ],
  ko: [
    {
      label: '낮은 가격순',
      message: '검색 결과를 낮은 가격순으로 정렬해줘',
    },
    {
      label: '뷰티 $50 이하',
      message: '검색 페이지에서 $50 이하 뷰티 상품을 보여줘',
    },
    {
      label: '장바구니로',
      message: '장바구니 페이지로 이동해줘',
    },
    {
      label: '노트북 검색',
      message: '노트북 검색 페이지를 열어줘',
    },
  ],
  id: [
    {
      label: 'Urut termurah',
      message: 'Urutkan pencarian dari harga terendah',
    },
    {
      label: 'Beauty di bawah $50',
      message: 'Tampilkan produk kecantikan di bawah $50 di halaman pencarian',
    },
    {
      label: 'Ke keranjang',
      message: 'Bawa saya ke halaman keranjang',
    },
    {
      label: 'Cari laptop',
      message: 'Buka halaman pencarian untuk laptop',
    },
  ],
};

export function getWelcomeGreeting(
  locale: Locale,
  name: string,
  mode: AssistantMode = 'general',
): string {
  if (mode === 'generative') {
    return GENERATIVE_GREETINGS[locale](name);
  }
  return GREETINGS[locale](name);
}

export function getWelcomeSuggestions(
  locale: Locale,
  mode: AssistantMode,
): WelcomeSuggestion[] {
  if (mode === 'generative') {
    return GENERATIVE_WELCOME_SUGGESTIONS[locale];
  }
  return WELCOME_SUGGESTIONS[locale];
}
