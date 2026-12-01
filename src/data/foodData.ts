export type CategoryId = 'fast-food' | 'fruits' | 'vegetables' | 'nuts' | 'grains';

export interface FoodCategory {
  id: CategoryId;
  label: string;
  speakText: string;
  phonetic: string;
  zhLabel: string;
  accentHex: string;
  softBgHex: string;
  borderHex: string;
  plateRimHex: string;
  plateInnerHex: string;
}

export interface FoodItem {
  id: string;
  name: string;
  phonetic: string;
  zhName: string;
  category: CategoryId;
  particleColor: string;
  secondaryColor: string;
}

export const FOOD_CATEGORIES: FoodCategory[] = [
  {
    id: 'fast-food',
    label: 'Fast Food',
    speakText: 'fast food',
    phonetic: '/fɑːst fuːd/',
    zhLabel: '快餐',
    accentHex: '#DC2626',
    softBgHex: '#FEF2F2',
    borderHex: '#FCA5A5',
    plateRimHex: '#EF4444',
    plateInnerHex: '#FFF5F5',
  },
  {
    id: 'fruits',
    label: 'Fruits',
    speakText: 'fruits',
    phonetic: '/fruːts/',
    zhLabel: '水果',
    accentHex: '#EA580C',
    softBgHex: '#FFF7ED',
    borderHex: '#FDBA74',
    plateRimHex: '#F97316',
    plateInnerHex: '#FFF9F2',
  },
  {
    id: 'vegetables',
    label: 'Vegetables',
    speakText: 'vegetables',
    phonetic: '/ˈvedʒtəblz/',
    zhLabel: '蔬菜',
    accentHex: '#15803D',
    softBgHex: '#F0FDF4',
    borderHex: '#86EFAC',
    plateRimHex: '#22C55E',
    plateInnerHex: '#F5FDF7',
  },
  {
    id: 'nuts',
    label: 'Nuts',
    speakText: 'nuts',
    phonetic: '/nʌts/',
    zhLabel: '坚果',
    accentHex: '#92400E',
    softBgHex: '#FEF3C7',
    borderHex: '#FCD34D',
    plateRimHex: '#D97706',
    plateInnerHex: '#FFFBEB',
  },
  {
    id: 'grains',
    label: 'Grains',
    speakText: 'grains',
    phonetic: '/ɡreɪnz/',
    zhLabel: '谷物',
    accentHex: '#A16207',
    softBgHex: '#FEFCE8',
    borderHex: '#FDE047',
    plateRimHex: '#EAB308',
    plateInnerHex: '#FEFDF2',
  },
];

export const CATEGORY_MAP: Record<CategoryId, FoodCategory> = FOOD_CATEGORIES.reduce(
  (acc, cat) => {
    acc[cat.id] = cat;
    return acc;
  },
  {} as Record<CategoryId, FoodCategory>
);

export const FOOD_ITEMS: FoodItem[] = [
  // Fast Food (3)
  {
    id: 'burger',
    name: 'Burger',
    phonetic: '/ˈbɜːrɡər/',
    zhName: '汉堡',
    category: 'fast-food',
    particleColor: '#F59E0B',
    secondaryColor: '#DC2626',
  },
  {
    id: 'pizza',
    name: 'Pizza',
    phonetic: '/ˈpiːtsə/',
    zhName: '披萨',
    category: 'fast-food',
    particleColor: '#EF4444',
    secondaryColor: '#FBBF24',
  },
  {
    id: 'fries',
    name: 'French Fries',
    phonetic: '/frentʃ fraɪz/',
    zhName: '薯条',
    category: 'fast-food',
    particleColor: '#FBBF24',
    secondaryColor: '#DC2626',
  },

  // Fruits (3)
  {
    id: 'apple',
    name: 'Apple',
    phonetic: '/ˈæpl/',
    zhName: '苹果',
    category: 'fruits',
    particleColor: '#EF4444',
    secondaryColor: '#FEF3C7',
  },
  {
    id: 'banana',
    name: 'Banana',
    phonetic: '/bəˈnɑːnə/',
    zhName: '香蕉',
    category: 'fruits',
    particleColor: '#FACC15',
    secondaryColor: '#FEF9C3',
  },
  {
    id: 'watermelon',
    name: 'Watermelon',
    phonetic: '/ˈwɔːtərmelən/',
    zhName: '西瓜',
    category: 'fruits',
    particleColor: '#FB7185',
    secondaryColor: '#4ADE80',
  },

  // Vegetables (3)
  {
    id: 'carrot',
    name: 'Carrot',
    phonetic: '/ˈkærət/',
    zhName: '胡萝卜',
    category: 'vegetables',
    particleColor: '#FB923C',
    secondaryColor: '#22C55E',
  },
  {
    id: 'broccoli',
    name: 'Broccoli',
    phonetic: '/ˈbrɒkəli/',
    zhName: '西兰花',
    category: 'vegetables',
    particleColor: '#22C55E',
    secondaryColor: '#15803D',
  },
  {
    id: 'eggplant',
    name: 'Eggplant',
    phonetic: '/ˈeɡplɑːnt/',
    zhName: '茄子',
    category: 'vegetables',
    particleColor: '#9333EA',
    secondaryColor: '#F3E8FF',
  },

  // Nuts (3)
  {
    id: 'peanut',
    name: 'Peanut',
    phonetic: '/ˈpiːnʌt/',
    zhName: '花生',
    category: 'nuts',
    particleColor: '#D97706',
    secondaryColor: '#FDE68A',
  },
  {
    id: 'walnut',
    name: 'Walnut',
    phonetic: '/ˈwɔːlnʌt/',
    zhName: '核桃',
    category: 'nuts',
    particleColor: '#92400E',
    secondaryColor: '#FCD34D',
  },
  {
    id: 'almond',
    name: 'Almond',
    phonetic: '/ˈɑːmənd/',
    zhName: '杏仁',
    category: 'nuts',
    particleColor: '#B45309',
    secondaryColor: '#FEF3C7',
  },

  // Grains (3)
  {
    id: 'bread',
    name: 'Bread',
    phonetic: '/bred/',
    zhName: '面包',
    category: 'grains',
    particleColor: '#F59E0B',
    secondaryColor: '#FEF3C7',
  },
  {
    id: 'rice',
    name: 'Rice',
    phonetic: '/raɪs/',
    zhName: '米饭',
    category: 'grains',
    particleColor: '#F8FAFC',
    secondaryColor: '#E2E8F0',
  },
  {
    id: 'oats',
    name: 'Oats',
    phonetic: '/oʊts/',
    zhName: '燕麦',
    category: 'grains',
    particleColor: '#EAB308',
    secondaryColor: '#FEF08A',
  },
];

export function createShuffledFoodDeck(): FoodItem[] {
  const copy = [...FOOD_ITEMS];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
