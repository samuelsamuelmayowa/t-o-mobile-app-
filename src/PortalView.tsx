import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { progressKeys, validProgress } from './portalProgress';
import { Button, colors, ErrorMessage, openExternal, s } from './ui';
import { bootstrapScript, ENTRY_URL, isEntryPage, isFirstParty, portalUrl } from './portalPolicy';

export type PortalViewProps = { path: string; token: string | null; email?: string; onClose: () => void };
export function PortalView({ path, token, email, onClose }: PortalViewProps) {
  const web = useRef<WebView>(null);
  const authenticated = !!token && !!email;
  const sent = useRef(false);
  const saveQueue = useRef(Promise.resolve());
  const [ready, setReady] = useState(!authenticated);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [canGoBack, setCanGoBack] = useState(false);
  useEffect(() => {
    if (ready) return;
    const timeout = setTimeout(() => setError('The learning portal could not connect. Check your connection and try again. If this continues, the website may need an update.'), 30000);
    return () => clearTimeout(timeout);
  }, [ready, attempt]);
  function retry() { sent.current = false; setReady(!authenticated); setError(''); setAttempt(value => value + 1); }
  function external(url: string) {
    if (/^https?:\/\//i.test(url)) void openExternal(url);
  }
  return <View style={{ flex: 1 }}>
    <View style={[s.row, { paddingHorizontal: 16, paddingBottom: 10 }]}>
      <Button title="Back" secondary disabled={!canGoBack} onPress={() => web.current?.goBack()} />
      <Button title="Reload" secondary onPress={retry} />
      <Button title="Close" secondary onPress={onClose} />
    </View>
    {!!error ? <View style={s.content}><ErrorMessage message={error} /><Button title="Try again" onPress={retry} /></View> : <>
      {!ready && <View style={[s.row, { padding: 16 }]}><ActivityIndicator color={colors.purple} /><Text style={s.body}>Connecting your learning account…</Text></View>}
      <WebView key={attempt} ref={web} style={{ flex: 1 }}
        source={{ uri: authenticated ? ENTRY_URL : portalUrl(path) }}
        incognito sharedCookiesEnabled={false} thirdPartyCookiesEnabled={false}
        originWhitelist={['https://*', 'http://*']}
        allowsInlineMediaPlayback allowsFullscreenVideo mediaPlaybackRequiresUserAction
        javaScriptCanOpenWindowsAutomatically={false} setSupportMultipleWindows
        onOpenWindow={event => external(event.nativeEvent.targetUrl)}
        onShouldStartLoadWithRequest={request => {
          // Vimeo and document frames must render, but cannot receive our session.
          if (request.isTopFrame === false) return /^https:\/\//.test(request.url) || request.url === 'about:blank';
          if (isFirstParty(request.url)) return true;
          external(request.url); return false;
        }}
        onNavigationStateChange={state => {
          setCanGoBack(state.canGoBack);
          if (isFirstParty(state.url) && !isEntryPage(state.url) && sent.current) setReady(true);
          if (authenticated && /\/(login|createAccount|loginskill)(?:[?#]|$)/.test(state.url)) {
            setError('Please close this portal and sign in again from the Account tab.');
          }
        }}
        onMessage={async event => {
          if (!authenticated || !isFirstParty(event.nativeEvent.url)) return;
          try {
            if (event.nativeEvent.data.length > 2_100_000) return;
            const message = JSON.parse(event.nativeEvent.data);
            if (message.type === 'to-mobile-progress' && sent.current && validProgress(email!, message.key, message.value)) {
              const key = `to-portal:${message.key}`;
              saveQueue.current = saveQueue.current.then(() => message.value === null ? AsyncStorage.removeItem(key) : AsyncStorage.setItem(key, message.value)).catch(() => {
                setError('Your lesson changes could not be saved on this device. Please try again.');
              });
              return;
            }
            if (sent.current || !isEntryPage(event.nativeEvent.url) || message.type !== 'to-mobile-ready') return;
            sent.current = true;
            const stored = await AsyncStorage.multiGet(progressKeys(email!).map(key => `to-portal:${key}`));
            const progress = Object.fromEntries(stored.filter(([key, value]) => validProgress(email!, key.slice(10), value) && value !== null).map(([key, value]) => [key.slice(10), value!])) as Record<string, string>;
            web.current?.injectJavaScript(bootstrapScript(token!, email!, path, progress));
          } catch { setError('Could not connect your account. Please try again.'); }
        }}
        onError={() => setError('Unable to load this page. Check your connection and try again.')}
        onHttpError={event => { if (isFirstParty(event.nativeEvent.url)) setError(`The learning portal returned an error (${event.nativeEvent.statusCode}). Please try again.`); }}
        onContentProcessDidTerminate={retry}
        startInLoadingState renderLoading={() => <ActivityIndicator size="large" color={colors.purple} />}
      />
    </>}
  </View>;
}
