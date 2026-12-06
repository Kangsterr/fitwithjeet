import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type TextProps,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, fonts } from '@/content/brand';

// Set belowHeader on screens that show a navigation header, which already
// covers the top safe area.
export function Screen({
  children,
  scroll = true,
  belowHeader = false,
}: {
  children: ReactNode;
  scroll?: boolean;
  belowHeader?: boolean;
}) {
  const body = scroll ? (
    <ScrollView contentContainerStyle={styles.screenContent} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  ) : (
    <View style={styles.screenContent}>{children}</View>
  );
  return (
    <SafeAreaView
      style={styles.screen}
      edges={belowHeader ? ['left', 'right'] : ['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {body}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Eyebrow(props: TextProps) {
  return <Text {...props} style={[styles.eyebrow, props.style]} />;
}

export function Title(props: TextProps) {
  return <Text {...props} style={[styles.title, props.style]} />;
}

export function Heading(props: TextProps) {
  return <Text {...props} style={[styles.heading, props.style]} />;
}

export function Body(props: TextProps & { muted?: boolean }) {
  return <Text {...props} style={[styles.body, props.muted && styles.muted, props.style]} />;
}

export function Field({ label, ...input }: TextInputProps & { label: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.muted}
        {...input}
        style={[styles.input, input.style]}
      />
    </View>
  );
}

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading,
  disabled,
  style,
}: ButtonProps) {
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={inactive}
      style={({ pressed }) => [
        styles.button,
        styles[`button_${variant}`],
        (pressed || inactive) && { opacity: 0.6 },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? colors.white : colors.ink} />
      ) : (
        <Text style={[styles.buttonText, styles[`buttonText_${variant}`]]}>{title}</Text>
      )}
    </Pressable>
  );
}

export function Card({
  children,
  accent,
  style,
}: {
  children: ReactNode;
  accent?: boolean;
  style?: ViewStyle;
}) {
  return <View style={[styles.card, accent && styles.cardAccent, style]}>{children}</View>;
}

export function Message({
  text,
  tone = 'error',
}: {
  text: string | null;
  tone?: 'error' | 'info';
}) {
  if (!text) return null;
  return (
    <View style={[styles.message, tone === 'info' && styles.messageInfo]}>
      <Text style={[styles.messageText, tone === 'error' && { color: colors.danger }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  screenContent: { flexGrow: 1, padding: 24, gap: 16 },
  eyebrow: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.muted,
  },
  title: {
    fontFamily: fonts.extrabold,
    fontSize: 34,
    lineHeight: 40,
    color: colors.ink,
    letterSpacing: -0.5,
  },
  heading: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 26, color: colors.ink },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, color: colors.ink },
  muted: { color: colors.muted },
  field: { gap: 6 },
  label: { fontFamily: fonts.semibold, fontSize: 14, color: colors.ink },
  input: {
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  button: {
    minHeight: 54,
    borderRadius: 999,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button_primary: { backgroundColor: colors.ink },
  button_secondary: { backgroundColor: colors.lime },
  button_ghost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.line },
  button_danger: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.danger },
  buttonText: { fontFamily: fonts.bold, fontSize: 16 },
  buttonText_primary: { color: colors.white },
  buttonText_secondary: { color: colors.ink },
  buttonText_ghost: { color: colors.ink },
  buttonText_danger: { color: colors.danger },
  card: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 20,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.line,
  },
  cardAccent: { backgroundColor: colors.lime, borderColor: colors.lime },
  message: { borderRadius: 12, padding: 12, backgroundColor: '#FDECEA' },
  messageInfo: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  messageText: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20, color: colors.ink },
});
