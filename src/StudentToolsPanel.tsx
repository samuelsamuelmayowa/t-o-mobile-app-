import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { studentToolGroups } from './studentTools';
import { usePortal } from './PortalProvider';
import { Button, Empty, Field, s } from './ui';

export function StudentToolsPanel() {
  const openPortal = usePortal();
  const [query, setQuery] = useState('');
  const groups = studentToolGroups.map(group => ({ ...group, items: group.items.filter(item =>
    `${group.title} ${item.title} ${item.detail}`.toLowerCase().includes(query.trim().toLowerCase())) })).filter(group => group.items.length);
  return <View style={{ gap: 18 }}>
    <Text style={s.heading}>Your learning tools</Text>
    <Text style={s.body}>Lessons, exams, labs, and community tools from T.O Analytics. Course enrollment still determines access.</Text>
    <Field label="Find a learning tool" value={query} onChangeText={setQuery} placeholder="Lessons, quizzes, labs…" autoCorrect={false} />
    {groups.map(group => <View key={group.title} style={{ gap: 12 }}><Text style={s.heading}>{group.title}</Text>
      {group.items.map(item => <View key={item.path} style={s.card}><Text style={s.heading}>{item.title}</Text><Text style={s.body}>{item.detail}</Text><Button title={`Open ${item.title}`} secondary onPress={() => openPortal(item.title, item.path)} /></View>)}
    </View>)}
    {!groups.length && <Empty title="No tools found" detail="Try another search, such as lessons, quizzes, or labs." />}
  </View>;
}
