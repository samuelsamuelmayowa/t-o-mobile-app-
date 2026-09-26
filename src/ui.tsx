import React from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';

export const colors = { purple: '#752CB6', ink: '#24163F', muted: '#766B86', background: '#FAF8FC', line: '#EAE3F1', soft: '#F0E5FB', white: '#FFFFFF', pink: '#C418AC' };
export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background }, content: { padding: 24, gap: 18, paddingBottom: 36 },
  title: { fontSize: 30, fontWeight: '800', color: colors.ink, letterSpacing: -0.8 },
  heading: { fontSize: 20, fontWeight: '700', color: colors.ink }, body: { fontSize: 15, color: colors.muted, lineHeight: 23 },
  eyebrow: { fontSize: 11, fontWeight: '800', letterSpacing: 2, color: colors.purple },
  card: { backgroundColor: colors.white, borderRadius: 22, padding: 20, borderWidth: 1, borderColor: colors.line, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  input: { backgroundColor: colors.white, borderColor: colors.line, borderWidth: 1, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 15, fontSize: 16, color: colors.ink },
  button: { backgroundColor: colors.purple, borderRadius: 14, padding: 16, minHeight: 52, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: 'white', fontWeight: '700', fontSize: 15 },
  chip: { paddingHorizontal: 17, paddingVertical: 11, borderRadius: 30, backgroundColor: colors.soft },
});
export function Page({ children }: React.PropsWithChildren) { return <SafeAreaView style={s.screen} edges={['top']}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>{children}</ScrollView></SafeAreaView>; }
export function Button({ title, onPress, busy, secondary, disabled }: { title: string; onPress: () => void; busy?: boolean; secondary?: boolean; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled: busy || disabled }} disabled={busy || disabled} onPress={onPress} style={({ pressed }) => [s.button, secondary && { backgroundColor: colors.soft }, { opacity: pressed || busy || disabled ? 0.6 : 1 }]}>{busy ? <ActivityIndicator color={secondary ? colors.purple : 'white'} /> : <Text style={[s.buttonText, secondary && { color: colors.purple }]}>{title}</Text>}</Pressable>;
}
export function Field({ label, ...props }: TextInputProps & { label: string }) { return <View style={{ gap: 8 }}><Text style={{ color: colors.ink, fontWeight: '600' }}>{label}</Text><TextInput accessibilityLabel={label} placeholderTextColor={colors.muted} style={s.input} {...props} /></View>; }
export function ErrorMessage({ message }: { message: string }) { return message ? <Text accessibilityRole="alert" style={{ color: '#A52B45', lineHeight: 22 }}>{message}</Text> : null; }
export function Empty({ title, detail }: { title: string; detail: string }) { return <View style={s.card}><Text style={s.heading}>{title}</Text><Text style={s.body}>{detail}</Text></View>; }
export async function openExternal(url: string) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') throw new Error('This link is not a supported web address.');
    await WebBrowser.openBrowserAsync(parsed.toString());
  } catch (error) { Alert.alert('Unable to open link', error instanceof Error ? error.message : 'Please try again.'); }
}
