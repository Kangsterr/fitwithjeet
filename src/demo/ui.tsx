// Demo building blocks. Visual direction: calm and editorial (after the
// reference app): light, large type; flat warm neutrals; square buttons;
// hairline dividers; lime only as a small accent. Colours stay FitWithJeet's.
import { Image, type ImageContentPosition, type ImageSource } from 'expo-image';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fonts } from '@/content/brand';

import { useDemo } from './store';

export const tone = {
  good: '#2E6B34',
  goodBg: '#E8F0E2',
  warn: '#8A5A00',
  warnBg: '#F6ECD6',
  bad: colors.danger,
  badBg: '#F7E6E3',
  soft: '#ECE9E2', // warm stone, for tracks and tonal blocks
  stone: '#E4E0D7',
};

export const radius = 6;

export function DemoScreen({
  children,
  title,
  eyebrow,
  back,
  right,
}: {
  children?: ReactNode;
  title?: string;
  eyebrow?: string;
  back?: boolean;
  right?: ReactNode;
}) {
  return (
    <SafeAreaView style={s.screen} edges={['top', 'left', 'right']}>
      <RoleBar />
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        {(title || back) && (
          <View style={s.titleRow}>
            <View style={{ flex: 1, gap: 8 }}>
              {back && (
                <Pressable onPress={() => router.back()} hitSlop={10}>
                  <Text style={s.back}>‹  Back</Text>
                </Pressable>
              )}
              {eyebrow && <Label>{eyebrow}</Label>}
              {title && <Text style={s.title}>{title}</Text>}
            </View>
            {right}
          </View>
        )}
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

// Thin bar at the top of every demo screen: who you are signed in as, and a
// way back to the role picker.
function RoleBar() {
  const { viewer, signOut } = useDemo();
  if (!viewer) return null;
  const label = viewer.role === 'client' ? 'Client' : viewer.role === 'coach' ? 'Coach' : 'Admin';
  return (
    <View style={s.roleBar}>
      <Text style={s.wordmark}>FITWITHJEET</Text>
      <Text style={s.roleName} numberOfLines={1}>
        Demo · {label}
      </Text>
      <Pressable
        onPress={() => {
          signOut();
          router.replace('/demo');
        }}
        hitSlop={8}>
        <Text style={s.switch}>Switch role</Text>
      </Pressable>
    </View>
  );
}

export function Label({ children, style }: { children: ReactNode; style?: TextStyle }) {
  return <Text style={[s.label, style]}>{children}</Text>;
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <View style={s.sectionRow}>
      <Text style={s.sectionTitle}>{children}</Text>
      {action}
    </View>
  );
}

export function Panel({
  children,
  style,
  accent,
  dark,
}: {
  children: ReactNode;
  style?: ViewStyle;
  accent?: boolean;
  dark?: boolean;
}) {
  return (
    <View style={[s.panel, accent && s.panelAccent, dark && s.panelDark, style]}>{children}</View>
  );
}

// A big, light number with a small unit, the main data style of the demo.
export function BigNumber({
  value,
  unit,
  size = 52,
  color = colors.ink,
}: {
  value: string;
  unit?: string;
  size?: number;
  color?: string;
}) {
  return (
    <Text style={[s.big, { fontSize: size, lineHeight: size * 1.1, color }]}>
      {value}
      {unit ? <Text style={[s.bigUnit, { color }]}> {unit}</Text> : null}
    </Text>
  );
}

export function Stat({
  label,
  value,
  unit,
  sub,
  dark,
  style,
}: {
  label: string;
  value: string;
  unit?: string;
  sub?: string;
  dark?: boolean;
  style?: ViewStyle;
}) {
  return (
    <View style={[s.stat, dark && s.panelDark, style]}>
      <Text style={[s.label, dark && { color: '#B9B6AE' }]} numberOfLines={1}>
        {label}
      </Text>
      <BigNumber value={value} unit={unit} size={30} color={dark ? colors.white : colors.ink} />
      {sub ? <Text style={[s.statSub, dark && { color: '#B9B6AE' }]}>{sub}</Text> : null}
    </View>
  );
}

export function Progress({
  value,
  max,
  color = colors.ink,
  track = tone.soft,
  height = 4,
}: {
  value: number;
  max: number;
  color?: string;
  track?: string;
  height?: number;
}) {
  const pct = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return (
    <View style={{ height, borderRadius: height, backgroundColor: track, overflow: 'hidden' }}>
      <View style={{ width: `${pct * 100}%`, height, borderRadius: height, backgroundColor: color }} />
    </View>
  );
}

// Slim bar chart drawn with Views, so it renders the same on iOS, Android and web.
export function Bars({
  values,
  labels,
  target,
  highlightLast = true,
  height = 110,
  format = (v) => String(v),
  color = colors.ink,
  uniform = false,
}: {
  values: number[];
  labels: string[];
  target?: number;
  highlightLast?: boolean;
  height?: number;
  format?: (v: number) => string;
  color?: string;
  /** Colour every bar the same instead of greying bars below the target. */
  uniform?: boolean;
}) {
  const max = Math.max(1, target ?? 0, ...values) * 1.1;
  const dense = values.length > 12;
  return (
    <View>
      <View style={[s.bars, { height }]}>
        {target ? (
          <View style={[s.targetLine, { bottom: (target / max) * height }]}>
            <Text style={s.targetText}>{format(target)}</Text>
          </View>
        ) : null}
        {values.map((v, i) => {
          const last = highlightLast && i === values.length - 1;
          return (
            <View key={i} style={s.barCol}>
              <View
                style={{
                  height: Math.max(2, (v / max) * height),
                  backgroundColor: last ? colors.lime : uniform || (target && v >= target) ? color : tone.stone,
                  borderRadius: 2,
                  width: dense ? '72%' : '62%',
                }}
              />
            </View>
          );
        })}
      </View>
      <AxisLabels labels={labels} dense={dense} />
    </View>
  );
}

function AxisLabels({ labels, dense }: { labels: string[]; dense: boolean }) {
  return (
    <View style={s.barLabels}>
      {labels.map((l, i) =>
        dense ? (
          // Dense columns are narrower than a two-digit label, so let it overflow its column.
          <View key={i} style={{ flex: 1, alignItems: 'center', overflow: 'visible' }}>
            {(i % 5 === 0 || i === labels.length - 1) && (
              <Text style={[s.barLabel, { fontSize: 9, width: 24 }]}>{l}</Text>
            )}
          </View>
        ) : (
          <Text key={i} style={s.barLabel} numberOfLines={1}>
            {l}
          </Text>
        ),
      )}
    </View>
  );
}

// Eaten vs burned per day, as paired slim bars.
export function PairBars({
  pairs,
  labels,
  height = 110,
}: {
  pairs: { a: number; b: number }[];
  labels: string[];
  height?: number;
}) {
  const max = Math.max(1, ...pairs.flatMap((p) => [p.a, p.b])) * 1.05;
  const dense = pairs.length > 12;
  const w = dense ? '35%' : 6;
  return (
    <View>
      <View style={[s.bars, { height }]}>
        {pairs.map((p, i) => (
          <View key={i} style={[s.barCol, { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: 2 }]}>
            <View style={{ width: w, height: Math.max(2, (p.a / max) * height), backgroundColor: colors.ink, borderRadius: 2 }} />
            <View style={{ width: w, height: Math.max(2, (p.b / max) * height), backgroundColor: '#C9E35A', borderRadius: 2 }} />
          </View>
        ))}
      </View>
      <AxisLabels labels={labels} dense={dense} />
      <View style={s.legend}>
        <Legend color={colors.ink} label="Eaten" />
        <Legend color="#C9E35A" label="Burned" />
      </View>
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 8, height: 8, borderRadius: 1, backgroundColor: color }} />
      <Text style={s.small}>{label}</Text>
    </View>
  );
}

// Underlined text tabs.
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={s.segmented}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable
            key={o.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.id)}
            style={[s.segment, on && s.segmentOn]}>
            <Text style={[s.segmentText, on && s.segmentTextOn]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Chip({
  label,
  kind = 'neutral',
  onPress,
  selected,
}: {
  label: string;
  kind?: 'neutral' | 'good' | 'warn' | 'bad' | 'lime' | 'dark';
  onPress?: () => void;
  selected?: boolean;
}) {
  const bg = {
    neutral: selected ? colors.ink : 'transparent',
    good: tone.goodBg,
    warn: tone.warnBg,
    bad: tone.badBg,
    lime: colors.lime,
    dark: colors.ink,
  }[kind];
  const fg = {
    neutral: selected ? colors.white : colors.ink,
    good: tone.good,
    warn: tone.warn,
    bad: tone.bad,
    lime: colors.ink,
    dark: colors.white,
  }[kind];
  const body = (
    <View style={[s.chip, { backgroundColor: bg }, kind === 'neutral' && !selected && s.chipBorder]}>
      <Text style={[s.chipText, { color: fg }]}>{label}</Text>
    </View>
  );
  return onPress ? (
    <Pressable onPress={onPress} accessibilityRole="button">
      {body}
    </Pressable>
  ) : (
    body
  );
}

// Square, solid button (the reference app's style) for the demo.
export function DemoButton({
  title,
  onPress,
  variant = 'dark',
  disabled,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: 'dark' | 'outline' | 'lime';
  disabled?: boolean;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        variant === 'outline' && s.buttonOutline,
        variant === 'lime' && { backgroundColor: colors.lime },
        (pressed || disabled) && { opacity: 0.55 },
        style,
      ]}>
      <Text style={[s.buttonText, variant !== 'dark' && { color: colors.ink }]}>{title}</Text>
    </Pressable>
  );
}

// A text action with a chevron, like "View all ›".
export function TextLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} hitSlop={8}>
      <Text style={s.textLink}>{label}  ›</Text>
    </Pressable>
  );
}

export function Avatar({ name, size = 40, lime }: { name: string; size?: number; lime?: boolean }) {
  const initials = name
    .split(' ')
    .map((x) => x[0])
    .slice(0, 2)
    .join('');
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: lime ? colors.lime : tone.stone,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Text style={{ fontFamily: fonts.semibold, fontSize: size * 0.34, color: colors.ink }}>
        {initials}
      </Text>
    </View>
  );
}

export function Row({
  children,
  onPress,
  style,
}: {
  children: ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
}) {
  const content = <View style={[s.row, style]}>{children}</View>;
  return onPress ? (
    <Pressable onPress={onPress} style={({ pressed }) => pressed && { opacity: 0.6 }}>
      {content}
    </Pressable>
  ) : (
    content
  );
}

export function Sheet({
  visible,
  onClose,
  title,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={s.sheetBackdrop}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <View style={s.sheet}>
          <View style={s.sheetHandle} />
          <View style={s.sheetHeader}>
            <Text style={s.sheetTitle}>{title}</Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <Text style={s.sheetClose}>Close</Text>
            </Pressable>
          </View>
          {children}
        </View>
      </View>
    </Modal>
  );
}

export function Small({ children, style }: { children: ReactNode; style?: object }) {
  return <Text style={[s.small, style]}>{children}</Text>;
}

export function Strong({ children, style }: { children: ReactNode; style?: object }) {
  return <Text style={[s.strong, style]}>{children}</Text>;
}

export const fmt = {
  n: (v: number) => Math.round(v).toLocaleString('en-IN'),
  k: (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}k` : String(Math.round(v))),
  pct: (v: number) => `${Math.round(v * 100)}%`,
  g: (v: number) => `${Math.round(v)} g`,
  signed: (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(Math.round(v)).toLocaleString('en-IN')}`,
};

const s = StyleSheet.create({
  photoHeader: { height: 240, borderRadius: 6, overflow: 'hidden', justifyContent: 'flex-end', backgroundColor: '#2A2A2A' },
  photoFade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '80%' },
  photoShade: { padding: 20, gap: 6 },
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 22, gap: 18, paddingBottom: 48, width: '100%', maxWidth: 720, alignSelf: 'center' },
  roleBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 22,
    paddingVertical: 12,
    backgroundColor: colors.paper,
  },
  wordmark: { fontFamily: fonts.semibold, fontSize: 12, letterSpacing: 3.2, color: colors.ink },
  roleName: { flex: 1, fontFamily: fonts.medium, fontSize: 12, color: colors.muted },
  switch: { fontFamily: fonts.semibold, fontSize: 12, color: colors.ink, textDecorationLine: 'underline' },
  titleRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, marginTop: 6 },
  back: { fontFamily: fonts.medium, fontSize: 14, color: colors.muted, marginBottom: 4 },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  title: { fontFamily: fonts.light, fontSize: 38, lineHeight: 44, color: colors.ink, letterSpacing: -1 },
  sectionRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 14 },
  sectionTitle: { fontFamily: fonts.regular, fontSize: 22, color: colors.ink, letterSpacing: -0.4 },
  panel: { backgroundColor: colors.white, borderRadius: radius, padding: 20, gap: 14 },
  panelAccent: { backgroundColor: tone.soft },
  panelDark: { backgroundColor: colors.ink },
  big: { fontFamily: fonts.light, color: colors.ink, letterSpacing: -1.5 },
  bigUnit: { fontFamily: fonts.regular, fontSize: 14, letterSpacing: 0 },
  stat: { flex: 1, minWidth: 96, backgroundColor: colors.white, borderRadius: radius, padding: 16, gap: 6 },
  statSub: { fontFamily: fonts.regular, fontSize: 12, color: colors.muted },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, position: 'relative' },
  barCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' },
  barLabels: { flexDirection: 'row', gap: 4, marginTop: 8 },
  barLabel: { flex: 1, textAlign: 'center', fontFamily: fonts.medium, fontSize: 10, color: colors.muted, letterSpacing: 0.5 },
  targetLine: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1, borderStyle: 'dashed', borderColor: '#B9B6AE', zIndex: 1 },
  targetText: { position: 'absolute', right: 0, top: -15, fontFamily: fonts.medium, fontSize: 10, color: colors.muted },
  legend: { flexDirection: 'row', gap: 16, marginTop: 10 },
  small: { fontFamily: fonts.regular, fontSize: 13, color: colors.muted, lineHeight: 19 },
  strong: { fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  segmented: { flexDirection: 'row', gap: 22, borderBottomWidth: 1, borderBottomColor: colors.line },
  segment: { paddingVertical: 10, borderBottomWidth: 2, borderBottomColor: 'transparent', marginBottom: -1 },
  segmentOn: { borderBottomColor: colors.ink },
  segmentText: { fontFamily: fonts.medium, fontSize: 14, color: colors.muted },
  segmentTextOn: { color: colors.ink, fontFamily: fonts.semibold },
  chip: { borderRadius: 3, paddingHorizontal: 9, paddingVertical: 5, alignSelf: 'flex-start' },
  chipBorder: { borderWidth: 1, borderColor: '#D5D2CA' },
  chipText: { fontFamily: fonts.semibold, fontSize: 11, letterSpacing: 0.4 },
  button: {
    minHeight: 50,
    borderRadius: 2,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ink,
  },
  buttonOutline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.ink },
  buttonText: { fontFamily: fonts.medium, fontSize: 15, color: colors.white, letterSpacing: 0.2 },
  textLink: { fontFamily: fonts.medium, fontSize: 13, color: colors.ink },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#D5D2CA',
  },
  sheetBackdrop: { flex: 1, backgroundColor: 'rgba(18,18,18,0.35)' },
  sheet: {
    backgroundColor: colors.paper,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    padding: 22,
    paddingTop: 10,
    gap: 14,
    maxHeight: '88%',
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  sheetHandle: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: '#D5D2CA', marginBottom: 6 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sheetTitle: { fontFamily: fonts.light, fontSize: 26, color: colors.ink, letterSpacing: -0.6 },
  sheetClose: { fontFamily: fonts.medium, fontSize: 14, color: colors.muted },
});

/** Full-width photo banner with the screen title over a bottom shade. */
export function PhotoHeader({
  source,
  eyebrow,
  title,
  position = 'center',
}: {
  source: ImageSource;
  eyebrow: string;
  title: string;
  position?: ImageContentPosition;
}) {
  return (
    <View style={s.photoHeader}>
      <Image source={source} contentFit="cover" contentPosition={position} style={StyleSheet.absoluteFill} />
      <LinearGradient
        colors={['rgba(18,18,18,0)', 'rgba(18,18,18,0.45)', 'rgba(18,18,18,0.78)']}
        locations={[0, 0.45, 1]}
        style={s.photoFade}
        pointerEvents="none"
      />
      <View style={s.photoShade}>
        <Label style={{ color: '#E9E6DF' }}>{eyebrow}</Label>
        <Text style={[s.title, { color: colors.white }]}>{title}</Text>
      </View>
    </View>
  );
}
