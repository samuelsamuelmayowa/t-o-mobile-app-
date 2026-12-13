import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider } from './src/session';
import { Navigation } from './src/navigation';
import { PortalProvider } from './src/PortalProvider';
export default function App() {
  return <SafeAreaProvider><SessionProvider><PortalProvider><StatusBar style="dark" /><Navigation /></PortalProvider></SessionProvider></SafeAreaProvider>;
}
