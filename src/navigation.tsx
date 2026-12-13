import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { DefaultTheme, NavigationContainer, NavigatorScreenParams } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSession } from './session';
import { colors } from './ui';
import { AuthScreen } from './screens/AuthScreen';
import { CoursesScreen, CourseScreen } from './screens/CoursesScreen';
import { HomeScreen, LearningScreen, AccountScreen } from './screens/StudentScreens';
import { MaterialsScreen, ClassroomScreen } from './screens/ResourcesScreen';
export type Tabs = { Home: undefined; Explore: undefined; Learning: undefined; Account: undefined };
export type RootStack = { Main: NavigatorScreenParams<Tabs> | undefined; Course: { id: number }; Auth: undefined; Materials: undefined; Classroom: { kind: 'splunk' | 'education' } };
const Stack = createNativeStackNavigator<RootStack>();
const Tab = createBottomTabNavigator<Tabs>();
const icons = { Home: 'home-outline', Explore: 'compass-outline', Learning: 'book-outline', Account: 'person-outline' } as const;
function MainTabs() {
  return <Tab.Navigator screenOptions={({ route }) => ({ headerShown: false, tabBarActiveTintColor: colors.purple, tabBarInactiveTintColor: colors.muted, tabBarStyle: { borderTopColor: colors.line, backgroundColor: 'white' }, tabBarLabelStyle: { fontSize: 11, fontWeight: '600' }, tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name]} color={color} size={size} /> })}>
    <Tab.Screen name="Home" component={HomeScreen} /><Tab.Screen name="Explore" component={CoursesScreen} /><Tab.Screen name="Learning" component={LearningScreen} options={{ title: 'My learning' }} /><Tab.Screen name="Account" component={AccountScreen} />
  </Tab.Navigator>;
}
export function Navigation() {
  const { user, ready } = useSession();
  if (!ready) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}><ActivityIndicator size="large" color={colors.purple} /></View>;
  return <NavigationContainer theme={{ ...DefaultTheme, colors: { ...DefaultTheme.colors, primary: colors.purple, background: colors.background, text: colors.ink } }}><Stack.Navigator screenOptions={{ headerShadowVisible: false, headerTintColor: colors.ink, headerStyle: { backgroundColor: colors.background }, contentStyle: { backgroundColor: colors.background } }}>
    <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} /><Stack.Screen name="Course" component={CourseScreen} options={{ title: 'Course details' }} /><Stack.Screen name="Auth" component={AuthScreen} options={{ title: 'Your account', presentation: 'modal' }} />
    {user && <Stack.Group navigationKey={user.email}><Stack.Screen name="Materials" component={MaterialsScreen} options={{ title: 'Class materials' }} /><Stack.Screen name="Classroom" component={ClassroomScreen} options={{ title: 'Live classroom' }} /></Stack.Group>}
  </Stack.Navigator></NavigationContainer>;
}
