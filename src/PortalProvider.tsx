import React, { createContext, useContext, useState } from 'react';
import { Modal, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSession } from './session';
import { PortalView } from './PortalView';
import { portalUrl } from './portalPolicy';
import { s } from './ui';

const Context = createContext<(title: string, path: string) => void>(() => {});
export function PortalProvider({ children }: React.PropsWithChildren) {
  const { user, sessionToken } = useSession();
  const [target, setTarget] = useState<{ title: string; path: string; owner: string | null } | null>(null);
  const close = () => setTarget(null);
  const visible = !!target && target.owner === sessionToken;
  return <Context.Provider value={(title, path) => { portalUrl(path); setTarget({ title, path, owner: sessionToken }); }}>
    {children}
    <Modal visible={visible} animationType="slide" onRequestClose={close} presentationStyle="fullScreen">
      <SafeAreaView style={s.screen}>
        <View style={{ padding: 16 }}><Text style={s.heading}>{target?.title}</Text></View>
        {visible && target && <PortalView key={`${target.path}:${target.owner}`} path={target.path} token={sessionToken} email={user?.email} onClose={close} />}
      </SafeAreaView>
    </Modal>
  </Context.Provider>;
}
export const usePortal = () => useContext(Context);
