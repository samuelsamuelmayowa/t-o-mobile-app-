import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { AuthResponse, configureSession, request, User } from './api';
import { getGoogleIdToken } from './googleAuth';

type Session = { token: string; user: User };
type AuthContext = { user: User | null; sessionToken: string | null; ready: boolean; notice: string; login: (email: string, password: string) => Promise<void>; loginWithGoogle: () => Promise<boolean>; signup: (name: string, email: string, password: string) => Promise<void>; logout: () => Promise<void> };
const Context = createContext<AuthContext | null>(null);
const KEY = 'to-analytics-session';
// Browser preview is memory-only. Native credentials stay in the OS secure store.
const storage = {
  read: () => Platform.OS === 'web' ? Promise.resolve(null) : SecureStore.getItemAsync(KEY),
  write: (value: string) => Platform.OS === 'web' ? Promise.resolve() : SecureStore.setItemAsync(KEY, value),
  clear: () => Platform.OS === 'web' ? Promise.resolve() : SecureStore.deleteItemAsync(KEY),
};
export function SessionProvider({ children }: React.PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState('');
  async function logout() {
    configureSession(null); setUser(null); setSessionToken(null);
    try { await storage.clear(); } catch { setNotice('Could not clear saved credentials. Please try signing out again.'); }
  }
  function activate(session: Session) {
    setSessionToken(session.token);
    configureSession(session.token, () => { setNotice('Your session has expired. Please sign in again.'); void logout(); });
    setUser(session.user);
  }
  useEffect(() => {
    storage.read().then(raw => {
      if (!raw) return;
      const session = JSON.parse(raw) as Session;
      if (typeof session.token === 'string' && typeof session.user?.email === 'string') activate(session);
    }).catch(() => { setNotice('Please sign in to restore your account.'); }).finally(() => setReady(true));
  }, []);
  async function login(email: string, password: string) {
    const result = await request<AuthResponse>('/login', { email: email.trim().toLowerCase(), password });
    await saveLogin(result);
  }
  async function loginWithGoogle() {
    const idToken = await getGoogleIdToken();
    if (!idToken) return false;
    const result = await request<AuthResponse>('/google/mobile', { idToken });
    await saveLogin(result);
    return true;
  }
  async function saveLogin(result: AuthResponse) {
    if (!result.token || !result.email) throw new Error('The server did not return a valid login.');
    const session = { token: result.token, user: { email: result.email, name: result.data?.name || result.email.split('@')[0] } };
    await storage.write(JSON.stringify(session));
    setNotice(''); activate(session);
  }
  async function signup(name: string, email: string, password: string) {
    await request('/sighup', { name: name.trim(), email: email.trim().toLowerCase(), password });
    // Signup tokens omit userId on this backend; obtain a normal login token.
    await login(email, password);
  }
  return <Context.Provider value={{ user, sessionToken, ready, notice, login, loginWithGoogle, signup, logout }}>{children}</Context.Provider>;
}
export function useSession() {
  const context = useContext(Context);
  if (!context) throw new Error('SessionProvider is required');
  return context;
}
