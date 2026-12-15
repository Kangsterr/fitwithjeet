// Brand and coach details shared with the website (src/content/site.ts in
// Kangsterr/fitwithjeet-website). Keep the two in step when Jeet's details change.

export const brand = {
  name: 'FitWithJeet',
  coach: 'Simranjeet Singh',
  coachShort: 'Jeet',
  tagline: 'Helping busy women build a stronger, healthier version of themselves.',
  instagram: 'https://www.instagram.com/fitwithjeet/',
  instagramHandle: '@fitwithjeet',
  bookingUrl: 'https://link.roasmail.com/widget/bookings/dccc',
};

// Same palette as the website (src/app/globals.css in the website repo).
export const colors = {
  paper: '#F6F5F1',
  ink: '#121212',
  muted: '#6B6B66',
  line: '#E3E1DA',
  lime: '#D4F36B',
  white: '#FFFFFF',
  danger: '#B42318',
};

export const fonts = {
  light: 'Manrope_300Light',
  regular: 'Manrope_400Regular',
  medium: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
  extrabold: 'Manrope_800ExtraBold',
};

export const goals = [
  { id: 'lose_weight', label: 'Lose weight' },
  { id: 'get_toned', label: 'Get toned' },
  { id: 'build_habits', label: 'Build healthy habits' },
  { id: 'manage_pcod_thyroid', label: 'Manage PCOD / thyroid' },
] as const;

export type GoalId = (typeof goals)[number]['id'];
