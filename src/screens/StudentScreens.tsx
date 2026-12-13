import React from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Announcement, WEBSITE_URL } from '../api';
import courses from '../courses';
import { useSession } from '../session';
import { useRemote } from '../useRemote';
import { Button, colors, Empty, ErrorMessage, openExternal, Page, s } from '../ui';
import { CourseCard, TabProps } from './CoursesScreen';
import { BrandLogo } from '../BrandLogo';
import { StudentToolsPanel } from '../StudentToolsPanel';
import { usePortal } from '../PortalProvider';

export function HomeScreen({ navigation }: TabProps<'Home'>) {
  const { user } = useSession();
  const remote = useRemote<{ response: Announcement[] }>('/messages');
  return <Page>
    <BrandLogo />
    <View style={[s.row, { justifyContent: 'space-between' }]}><View><Text style={s.eyebrow}>T.O ANALYTICS</Text><Text style={[s.body, { marginTop: 6 }]}>Learn. Practice. Grow.</Text></View><View style={[s.chip, { borderRadius: 18 }]}><Ionicons name="school-outline" size={28} color={colors.purple} /></View></View>
    <Text style={[s.title, { marginTop: 12 }]}>{user ? `Welcome, ${user.name.split(' ')[0]}.` : 'Your future starts\nwith a new skill.'}</Text>
    <View style={[s.card, { backgroundColor: '#2D2065', borderColor: '#2D2065', padding: 25, marginVertical: 4, gap: 16 }]}>
      <Text style={[s.eyebrow, { color: '#D8B6FF' }]}>LEARN WITH PURPOSE</Text><Text style={[s.title, { color: 'white', fontSize: 28 }]}>Big ambitions.{'\n'}Practical skills.</Text><Text style={[s.body, { color: '#DED7F1' }]}>Build confidence in technology, data, and your next career move.</Text><Button title="Find your course →" onPress={() => navigation.navigate('Explore')} />
    </View>
    <View style={s.row}><View style={[s.card, { flex: 1 }]}><Ionicons name="book-outline" size={25} color={colors.purple} /><Text style={s.heading}>{courses.length} courses</Text><Text style={s.body}>Find your path</Text></View><View style={[s.card, { flex: 1 }]}><Ionicons name="people-outline" size={25} color={colors.purple} /><Text style={s.heading}>Live learning</Text><Text style={s.body}>Learn together</Text></View></View>
    <Text style={s.heading}>From the community</Text>
    {remote.loading && !remote.data && <ActivityIndicator color={colors.purple} />}
    {!!remote.error && <View style={s.card}><ErrorMessage message={remote.error} /><Button title="Retry announcements" secondary onPress={() => void remote.refresh()} /></View>}
    {remote.data?.response?.map(item => <View key={item._id} style={s.card}><Text style={s.eyebrow}>ANNOUNCEMENT</Text><Text style={s.body}>{item.message}</Text></View>)}
    {!remote.loading && !remote.error && !remote.data?.response?.length && <Text style={s.body}>You are all caught up. New announcements will appear here.</Text>}
    <Text style={s.heading}>Discover your next skill</Text>
    <CourseCard course={courses[0]} onPress={() => navigation.navigate('Course', { id: courses[0].id })} />
  </Page>;
}

export function LearningScreen({ navigation }: TabProps<'Learning'>) {
  const { user } = useSession();
  if (!user) return <Page><Text style={s.eyebrow}>YOUR LEARNING SPACE</Text><Text style={s.title}>Keep moving forward.</Text><Empty title="Make room for your next chapter" detail="Sign in with your T.O Analytics account to access class links and learning materials." /><Button title="Sign in to continue" onPress={() => navigation.navigate('Auth')} /></Page>;
  return <Page><Text style={s.eyebrow}>YOUR LEARNING SPACE</Text><Text style={s.title}>Let&apos;s keep learning.</Text><Text style={s.body}>Everything you need for your next session.</Text>
    <View style={s.card}><Ionicons name="documents-outline" size={30} color={colors.purple} /><Text style={s.heading}>Class materials</Text><Text style={s.body}>Open the resources shared by your instructors.</Text><Button title="Browse materials" onPress={() => navigation.navigate('Materials')} /></View>
    <View style={s.card}><Ionicons name="videocam-outline" size={30} color={colors.purple} /><Text style={s.heading}>Join your live class</Text><Text style={s.body}>Class links are available for eligible students.</Text><Button title="Splunk classroom" onPress={() => navigation.navigate('Classroom', { kind: 'splunk' })} /><Button title="Educational consulting" secondary onPress={() => navigation.navigate('Classroom', { kind: 'education' })} /></View>
    <StudentToolsPanel />
  </Page>;
}

export function AccountScreen({ navigation }: TabProps<'Account'>) {
  const { user, logout, notice } = useSession();
  const openPortal = usePortal();
  return <Page><BrandLogo /><Text style={s.title}>Your account</Text>
    <View style={s.card}><View style={[s.chip, { alignSelf: 'flex-start' }]}><Ionicons name="person-outline" size={30} color={colors.purple} /></View><Text style={s.heading}>{user?.name || 'Welcome to your next chapter'}</Text><Text style={s.body}>{user?.email || 'Sign in to bring your learning with you.'}</Text>{!user && <Button title="Sign in / Create account" onPress={() => navigation.navigate('Auth')} />}</View>
    <ErrorMessage message={notice} />
    {user && <Button title="View website profile" secondary onPress={() => openPortal('My profile', '/myProfile')} />}
    <View style={s.card}><Text style={s.heading}>Here to help you grow</Text><Text style={s.body}>Have a question about your course or account? Get in touch with our team.</Text><Button title="Contact T.O Analytics ↗" secondary onPress={() => void openExternal(`${WEBSITE_URL}/contact`)} /></View>
    {user && <Button title="Sign out" secondary onPress={() => void logout()} />}
    <Text style={[s.body, { textAlign: 'center', fontSize: 12 }]}>T.O Analytics · Mobile 1.0.0</Text>
  </Page>;
}
