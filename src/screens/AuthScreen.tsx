import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { request } from '../api';
import { useSession } from '../session';
import { Button, ErrorMessage, Field, Page, s } from '../ui';
import type { RootStack } from '../navigation';
import { BrandLogo } from '../BrandLogo';

export function AuthScreen({ navigation }: NativeStackScreenProps<RootStack, 'Auth'>) {
  const { login, loginWithGoogle, signup } = useSession();
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  async function submitGoogle() {
    if (busy) return;
    setError(''); setMessage(''); setBusy(true); setGoogleBusy(true);
    try {
      if (await loginWithGoogle()) navigation.goBack();
    } catch (e) { setError(e instanceof Error ? e.message : 'Google sign-in failed. Please try again.'); }
    finally { setBusy(false); setGoogleBusy(false); }
  }
  function switchMode(next: typeof mode) { setMode(next); setError(''); setMessage(''); }
  async function submit() {
    if (busy) return;
    setError(''); setMessage('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError('Enter a valid email address.'); return; }
    if (mode === 'signup' && (!name.trim() || password.length < 8)) { setError('Enter your name and a password with at least 8 characters.'); return; }
    if (mode === 'login' && !password) { setError('Enter your password.'); return; }
    setBusy(true);
    try {
      if (mode === 'reset') {
        await request('/forgot-password', { email: email.trim().toLowerCase() });
        setMessage('Check your email for a link to reset your password.');
      } else {
        if (mode === 'signup') await signup(name, email, password); else await login(email, password);
        navigation.goBack();
      }
    } catch (e) { setError(e instanceof Error ? e.message : 'Please try again.'); }
    finally { setBusy(false); }
  }
  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><Page>
    <BrandLogo />
    <Text style={s.eyebrow}>YOUR NEXT CHAPTER</Text>
    <Text style={s.title}>{mode === 'login' ? 'Welcome back.' : mode === 'signup' ? 'Build your future.' : 'Forgot password?'}</Text>
    <Text style={s.body}>{mode === 'reset' ? 'We will send a reset link to your account email.' : 'Your courses, your community, and your next big step. All in one place.'}</Text>
    <View style={[s.card, { marginTop: 12, gap: 20 }]}>
      {mode !== 'reset' && <>
        <Button title="Continue with Google" secondary onPress={() => void submitGoogle()} busy={googleBusy} disabled={busy} />
        <Text style={[s.body, { textAlign: 'center' }]}>Sign in or create your account with Google.</Text>
        <Text style={[s.body, { textAlign: 'center' }]}>or continue with email</Text>
      </>}
      {mode === 'signup' && <Field label="Full name" value={name} onChangeText={setName} autoComplete="name" editable={!busy} />}
      <Field label="Email address" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" editable={!busy} />
      {mode !== 'reset' && <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} editable={!busy} onSubmitEditing={() => void submit()} />}
      <ErrorMessage message={error} />
      {!!message && <Text accessibilityRole="alert" style={s.body}>{message}</Text>}
      <Button title={mode === 'login' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Send reset link'} onPress={() => void submit()} busy={busy && !googleBusy} disabled={busy} />
      {mode === 'login' && <Button title="Forgot password?" secondary disabled={busy} onPress={() => switchMode('reset')} />}
    </View>
    <Button title={mode === 'login' ? 'New here? Create an account' : 'Already have an account? Sign in'} secondary disabled={busy} onPress={() => switchMode(mode === 'login' ? 'signup' : 'login')} />
  </Page></KeyboardAvoidingView>;
}
