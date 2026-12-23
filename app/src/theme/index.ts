// KaamSaathi design system — one place for colour, type, spacing and shadow.

export const colors = {
  // Brand
  ink: '#14112E', // deepest text / dark surfaces
  indigo: '#2B2670',
  violet: '#5B4BFF', // primary
  violetSoft: '#EEEBFF',
  lilac: '#8F84FF',
  saffron: '#FF8A3D', // warm accent
  saffronSoft: '#FFF1E6',

  // Surfaces
  bg: '#F6F5FB',
  card: '#FFFFFF',
  line: '#ECEAF4',
  lineStrong: '#DCD8EA',

  // Text
  text: '#14112E',
  textMid: '#5C5875',
  textSoft: '#9A96B0',
  white: '#FFFFFF',

  // Status
  green: '#12B76A',
  greenSoft: '#E7F8EF',
  amber: '#F5A524',
  amberSoft: '#FFF6E3',
  red: '#F04438',
  redSoft: '#FEECEB',
  blue: '#2E90FA',
  blueSoft: '#E8F3FF',
};

export const gradients = {
  brand: ['#3A2FD9', '#6A4BFF', '#9B6BFF'] as const,
  night: ['#14112E', '#2B2670'] as const,
  sunrise: ['#FF8A3D', '#FF5E62'] as const,
  green: ['#12B76A', '#0E9F6E'] as const,
  red: ['#F04438', '#D92D20'] as const,
  amber: ['#F5A524', '#F08C00'] as const,
};

export const font = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
};

export const radius = { sm: 10, md: 14, lg: 20, xl: 28, pill: 999 };
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 };

export const shadow = {
  card: {
    shadowColor: '#2B2670',
    shadowOpacity: 0.07,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  lift: {
    shadowColor: '#3A2FD9',
    shadowOpacity: 0.28,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 12 },
    elevation: 10,
  },
};

export type Health = 'ontrack' | 'risk' | 'stuck' | 'done';

export const healthMeta: Record<Health, { label: string; hi: string; color: string; soft: string }> = {
  ontrack: { label: 'On track', hi: 'Sahi chal raha', color: colors.green, soft: colors.greenSoft },
  risk: { label: 'At risk', hi: 'Dhyan do', color: colors.amber, soft: colors.amberSoft },
  stuck: { label: 'Stuck', hi: 'Atka hua', color: colors.red, soft: colors.redSoft },
  done: { label: 'Delivered', hi: 'Pura hua', color: colors.violet, soft: colors.violetSoft },
};
