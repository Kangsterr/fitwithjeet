// Demo building blocks on top of the shared design system (src/components/ui).
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fonts } from '@/content/brand';

import { useDemo } from './store';

export const tone = {
  good: '#2E7D32',
  goodBg: '#E6F4E1',
  warn: '#8A5A00',
  warnBg: '#FFF1CC',
  bad: colors.danger,
  badBg: '#FDECEA',
  soft: '#EFEDE6',
};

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
            <View style={{ flex: 1, gap: 4 }}>
              {back && (
                <Pressable onPress={() => router.back()} hitSlop={10}>
                  <Text style={s.back}>‹ Back</Text>
                </Pressable>
              )}
              {eyebrow && <Text style={s.eyebrow}>{eyebrow}</Text>}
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
      <View style={s.roleBadge}>
        <Text style={s.roleBadgeText}>DEMO · {label}</Text>
      </View>
      <Text style={s.roleName} numberOfLines={1}>
        {viewer.name}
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
      <Text style={[s.statLabel, dark && { color: '#BDBDB6' }]} numberOfLines={1}>
        {label}
      </Text>
      <Text style={[s.statValue, dark && { color: colors.white }]}>
        {value}
        {unit ? <Text style={[s.statUnit, dark && { color: '#BDBDB6' }]}> {unit}</Text> : null}
      </Text>
      {sub ? <Text style={[s.statSub, dark && { color: '#BDBDB6' }]}>{sub}</Text> : null}
    </View>
  );
}

export function Progress({
  value,
  max,
  color = colors.ink,
  track = tone.soft,
  height = 10,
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

// Simple bar chart drawn with Views, so it renders the same on iOS, Android and web.
export function Bars({
  values,
  labels,
  target,
  highlightLast = true,
  height = 120,
  format = (v) => String(v),
  color = colors.ink,
}: {
  values: number[];
  labels: string[];
  target?: number;
  highlightLast?: boolean;
  height?: number;
  format?: (v: number) => string;
  color?: string;
}) {
  const max = Math.max(1, target ?? 0, ...values) * 1.1;
  const dense = values.length > 12;
  return (
    <View>
      <View style={[s.bars, { height }]}>
        {target ? (
          <View style={[s.targetLine, { bottom: (target / max) * height }]}>
            <Text style={s.targetText}>Goal {format(target)}</Text>
          </View>
        ) : null}
        {values.map((v, i) => {
          const last = highlightLast && i === values.length - 1;
          return (
            <View key={i} style={s.barCol}>
              <View
                style={{
                  height: Math.max(2, (v / max) * height),
                  backgroundColor: last ? colors.lime : target && v >= target ? color : '#BDBAB0',
                  borderRadius: dense ? 3 : 8,
                  width: '100%',
                }}
              />
            </View>
          );
        })}
      </View>
      <View style={s.barLabels}>
        {labels.map((l, i) => (
          <Text key={i} style={[s.barLabel, dense && { fontSize: 9 }]} numberOfLines={1}>
            {dense && i % 5 !== 0 && i !== labels.length - 1 ? '' : l}
          </Text>
        ))}
      </View>
    </View>
  );
}

// Eaten vs burned per day, as paired bars.
export function PairBars({
  pairs,
  labels,
  height = 120,
}: {
  pairs: { a: number; b: number }[];
  labels: string[];
  height?: number;
}) {
  const max = Math.max(1, ...pairs.flatMap((p) => [p.a, p.b])) * 1.05;
  const dense = pairs.length > 12;
  return (
    <View>
      <View style={[s.bars, { height, gap: dense ? 2 : 8 }]}>
        {pairs.map((p, i) => (
          <View key={i} style={[s.barCol, { flexDirection: 'row', gap: 2 }]}>
            <View style={{ flex: 1, height: Math.max(2, (p.a / max) * height), backgroundColor: colors.ink, borderRadius: 4 }} />
            <View style={{ flex: 1, height: Math.max(2, (p.b / max) * height), backgroundColor: colors.lime, borderRadius: 4 }} />
          </View>
        ))}
      </View>
      <View style={s.barLabels}>
        {labels.map((l, i) => (
          <Text key={i} style={[s.barLabel, dense && { fontSize: 9 }]} numberOfLines={1}>
            {dense && i % 5 !== 0 && i !== labels.length - 1 ? '' : l}
          </Text>
        ))}
      </View>
      <View style={s.legend}>
        <Legend color={colors.ink} label="Eaten" />
        <Legend color={colors.lime} label="Burned" />
      </View>
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: color }} />
      <Text style={s.small}>{label}</Text>
    </View>
  );
}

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
    neutral: selected ? colors.ink : colors.white,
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
        backgroundColor: lime ? colors.lime : colors.ink,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Text style={{ fontFamily: fonts.bold, fontSize: size * 0.36, color: lime ? colors.ink : colors.white }}>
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
    <Pressable onPress={onPress} style={({ pressed }) => pressed && { opacity: 0.7 }}>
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
  screen: { flex: 1, backgroundColor: colors.paper },
  content: { padding: 20, gap: 14, paddingBottom: 40, width: '100%', maxWidth: 720, alignSelf: 'center' },
  roleBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: colors.paper,
  },
  roleBadge: { backgroundColor: colors.ink, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  roleBadgeText: { fontFamily: fonts.bold, fontSize: 11, color: colors.lime, letterSpacing: 0.6 },
  roleName: { flex: 1, fontFamily: fonts.semibold, fontSize: 13, color: colors.ink },
  switch: { fontFamily: fonts.bold, fontSize: 13, color: colors.ink, textDecorationLine: 'underline' },
  titleRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, marginTop: 4 },
  back: { fontFamily: fonts.semibold, fontSize: 15, color: colors.muted, marginBottom: 6 },
  eyebrow: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  title: { fontFamily: fonts.extrabold, fontSize: 30, lineHeight: 36, color: colors.ink, letterSpacing: -0.5 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  sectionTitle: { fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
  panel: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 18,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.line,
  },
  panelAccent: { backgroundColor: colors.lime, borderColor: colors.lime },
  panelDark: { backgroundColor: colors.ink, borderColor: colors.ink },
  stat: {
    flex: 1,
    minWidth: 96,
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 14,
    gap: 4,
    borderWidth: 1,
    borderColor: colors.line,
  },
  statLabel: { fontFamily: fonts.semibold, fontSize: 11, color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.5 },
  statValue: { fontFamily: fonts.extrabold, fontSize: 26, color: colors.ink, letterSpacing: -0.5 },
  statUnit: { fontFamily: fonts.semibold, fontSize: 14, color: colors.muted },
  statSub: { fontFamily: fonts.medium, fontSize: 12, color: colors.muted },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, position: 'relative' },
  barCol: { flex: 1, alignItems: 'flex-end', justifyContent: 'flex-end', height: '100%' },
  barLabels: { flexDirection: 'row', gap: 6, marginTop: 6 },
  barLabel: { flex: 1, textAlign: 'center', fontFamily: fonts.medium, fontSize: 11, color: colors.muted },
  targetLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.muted,
    zIndex: 1,
  },
  targetText: {
    position: 'absolute',
    right: 0,
    top: -16,
    fontFamily: fonts.semibold,
    fontSize: 10,
    color: colors.muted,
  },
  legend: { flexDirection: 'row', gap: 16, marginTop: 8 },
  small: { fontFamily: fonts.medium, fontSize: 13, color: colors.muted, lineHeight: 18 },
  strong: { fontFamily: fonts.bold, fontSize: 15, color: colors.ink },
  segmented: {
    flexDirection: 'row',
    backgroundColor: tone.soft,
    borderRadius: 999,
    padding: 4,
    gap: 4,
  },
  segment: { flex: 1, paddingVertical: 9, borderRadius: 999, alignItems: 'center' },
  segmentOn: { backgroundColor: colors.ink },
  segmentText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.muted },
  segmentTextOn: { color: colors.white },
  chip: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5, alignSelf: 'flex-start' },
  chipBorder: { borderWidth: 1, borderColor: colors.line },
  chipText: { fontFamily: fonts.semibold, fontSize: 12 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  sheetBackdrop: { flex: 1, backgroundColor: 'rgba(18,18,18,0.4)' },
  sheet: {
    backgroundColor: colors.paper,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    gap: 12,
    maxHeight: '85%',
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sheetTitle: { fontFamily: fonts.extrabold, fontSize: 22, color: colors.ink },
  sheetClose: { fontFamily: fonts.bold, fontSize: 15, color: colors.muted },
});
