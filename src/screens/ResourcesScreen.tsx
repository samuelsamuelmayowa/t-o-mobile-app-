import React from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { API_URL, ClassLink, Material } from '../api';
import { useSession } from '../session';
import { useRemote } from '../useRemote';
import { Button, colors, Empty, ErrorMessage, openExternal, Page, s } from '../ui';

export function MaterialsScreen() {
  const remote = useRemote<Material[]>('/files');
  return <SafeAreaView style={s.screen} edges={['bottom']}><ScrollView contentContainerStyle={s.content} refreshControl={<RefreshControl refreshing={remote.loading} onRefresh={() => void remote.refresh()} tintColor={colors.purple} />}>
    <Text style={s.title}>Your resource library</Text><Text style={s.body}>Class notes and reference materials, wherever you learn.</Text>
    <ErrorMessage message={remote.error} />{!!remote.error && <Button title="Try again" secondary onPress={() => void remote.refresh()} />}
    {!remote.loading && !remote.error && !remote.data?.length && <Empty title="No materials yet" detail="Resources will appear here when your instructor shares them." />}
    {remote.data?.map(item => <View key={item._id} style={s.card}><Text style={s.eyebrow}>{item.fileType?.toUpperCase() || 'RESOURCE'}</Text><Text style={s.heading}>{item.title}</Text>{!!item.description && <Text style={s.body}>{item.description}</Text>}<Button title="Open resource ↗" secondary onPress={() => { try { void openExternal(new URL(item.fileUrl, `${API_URL}/`).toString()); } catch { void openExternal(''); } }} /></View>)}
  </ScrollView></SafeAreaView>;
}

export function ClassroomScreen({ route }: { route: { params: { kind: 'splunk' | 'education' } } }) {
  const { user } = useSession();
  const remote = useRemote<{ response: ClassLink[] }>(user ? `/${route.params.kind === 'splunk' ? 'link' : 'linkeducational'}/${encodeURIComponent(user.email)}` : null);
  return <Page><Text style={s.eyebrow}>LEARN TOGETHER</Text><Text style={s.title}>{route.params.kind === 'splunk' ? 'Splunk classroom' : 'Educational consulting'}</Text><Text style={s.body}>Join the session shared by your instructor.</Text>
    {remote.loading && <ActivityIndicator color={colors.purple} />}<ErrorMessage message={remote.error} />
    {!!remote.error && <><Text style={s.body}>If you are enrolled and cannot access your class, contact your instructor.</Text><Button title="Try again" secondary onPress={() => void remote.refresh()} /></>}
    {remote.data?.response?.map(item => <View key={item._id} style={s.card}><Text style={s.heading}>Your class link</Text><Button title="Join class ↗" onPress={() => void openExternal(item.link)} /></View>)}
    {!remote.loading && !remote.error && !remote.data?.response?.length && <Empty title="No class link yet" detail="Check back when your instructor schedules a session." />}
  </Page>;
}
