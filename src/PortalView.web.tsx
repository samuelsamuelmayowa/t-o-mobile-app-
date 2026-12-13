import React from 'react';
import { Text, View } from 'react-native';
import { Button, openExternal, s } from './ui';
import { portalUrl } from './portalPolicy';

type Props = { path: string; token: string | null; email?: string; onClose: () => void };
export function PortalView({ path, onClose }: Props) {
  return <View style={s.content}><Text style={s.heading}>Continue on T.O Analytics</Text>
    <Text style={s.body}>On iPhone and Android, this page opens inside the app. In this browser preview, it opens on the website and may ask you to sign in.</Text>
    <Button title="Open website" onPress={() => void openExternal(portalUrl(path))} />
    <Button title="Close" secondary onPress={onClose} />
  </View>;
}
