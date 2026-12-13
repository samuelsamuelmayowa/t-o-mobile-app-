import React, { useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { catalogEntries, categories, category, searchCourses } from '../courseSearch';
import type { CatalogEntry } from '../courseSearch';
import { Button, colors, Empty, Field, Page, s } from '../ui';
import { usePortal } from '../PortalProvider';
import type { RootStack, Tabs } from '../navigation';
export type TabProps<T extends keyof Tabs> = CompositeScreenProps<BottomTabScreenProps<Tabs, T>, NativeStackScreenProps<RootStack>>;
export type Course = CatalogEntry;
export function CourseCard({ course, onPress }: { course: Course; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={`View ${course.courseName} course`} onPress={onPress} style={({ pressed }) => [s.card, { padding: 0, overflow: 'hidden', opacity: pressed ? 0.8 : 1 }]}>
    <Image source={course.image} style={{ width: '100%', height: 160, backgroundColor: colors.soft }} resizeMode="cover" />
    <View style={{ padding: 20, gap: 8 }}><Text style={s.eyebrow}>{category(course.courseName).toUpperCase()}</Text><Text style={s.heading}>{course.courseName}</Text><Text style={s.body}>{course.intro}</Text><Text style={{ color: colors.purple, fontWeight: '700', marginTop: 4 }}>Explore course →</Text></View>
  </Pressable>;
}
export function CoursesScreen({ navigation }: TabProps<'Explore'>) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const results = searchCourses(query, filter);
  return <Page><Text style={s.eyebrow}>FIND YOUR NEXT STEP</Text><Text style={s.title}>Explore courses</Text><Text style={s.body}>Real skills. New possibilities.</Text>
    <Field label="Search courses" placeholder="Splunk, Linux, data…" value={query} onChangeText={setQuery} autoCorrect={false} />
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>{categories.map(item => <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected: filter === item }} onPress={() => setFilter(item)} style={[s.chip, filter === item && { backgroundColor: colors.purple }]}><Text style={{ color: filter === item ? 'white' : colors.purple, fontWeight: '600' }}>{item}</Text></Pressable>)}</ScrollView>
    <Text style={s.body}>{results.length} courses and short courses to explore</Text>
    {results.map(course => <CourseCard key={course.id} course={course} onPress={() => navigation.navigate('Course', { id: course.id })} />)}
    {!results.length && <Empty title="No courses found" detail="Try another subject or choose All categories." />}
  </Page>;
}
export function CourseScreen({ route, navigation }: NativeStackScreenProps<RootStack, 'Course'>) {
  const openPortal = usePortal();
  const course = catalogEntries.find(c => c.id === route.params.id);
  if (!course) return <Page><Empty title="Course not found" detail="Go back and choose another course." /></Page>;
  return <Page><Image source={course.image} style={{ width: '100%', height: 210, borderRadius: 24 }} /><Text style={s.eyebrow}>{category(course.courseName).toUpperCase()}</Text><Text style={s.title}>{course.courseName}</Text><Text style={s.heading}>{course.intro}</Text><Text style={s.body}>{course.description}</Text>
    {!!course.parentName && <Text style={s.body}>Part of {course.parentName}</Text>}
    {!!course.duration && <Text style={s.body}>Duration: {course.duration}</Text>}
    <Text style={[s.heading, { marginTop: 12 }]}>What you will learn</Text>
    {course.whatToLearn.map((topic, index) => <View key={topic} style={s.row}><View style={[s.chip, { paddingHorizontal: 12 }]}><Text style={{ color: colors.purple, fontWeight: '700' }}>{String(index + 1).padStart(2, '0')}</Text></View><Text style={[s.body, { flex: 1, color: colors.ink }]}>{topic}</Text></View>)}
    {!!course.otherSubCourses?.length && <><Text style={s.heading}>Explore individual short courses</Text>{course.otherSubCourses.map(sub => <View key={sub.id} style={s.card}><Text style={s.heading}>{sub.name}</Text><Text style={s.body}>{sub.duration}</Text><Text style={s.body}>{sub.description}</Text><Button title="View short course" secondary onPress={() => navigation.push('Course', { id: sub.id })} /></View>)}</>}
    <View style={s.card}><Text style={s.heading}>Take the next step</Text><Text style={s.body}>View current enrollment details and availability.</Text><Button title="View enrollment" onPress={() => openPortal(course.courseName, `/courses/${encodeURIComponent((course.parentName || course.courseName).toLowerCase())}`)} /></View>
  </Page>;
}

