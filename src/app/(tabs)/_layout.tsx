import Feather from '@expo/vector-icons/Feather';
import { Tabs } from 'expo-router/js-tabs';
import { Platform, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C, F, LARGHEZZA_MAX } from '@/theme';
import { alCambioSezione, type IconName } from '@/components/ui';
import { conTransizione } from '@/transizioni';

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: 'Oggi', icon: 'file-text' },
  { name: 'parlamento', title: 'Parlamento', icon: 'columns' },
  { name: 'politici', title: 'Politici', icon: 'user' },
  { name: 'test', title: 'Test', icon: 'compass' },
  { name: 'scopri', title: 'Scopri', icon: 'grid' },
];

export default function TabsLayout() {
  const { width } = useWindowDimensions();
  const { bottom } = useSafeAreaInsets();
  const margine = Math.max(14, (width - LARGHEZZA_MAX + 40) / 2); // su schermi larghi la barra resta al centro
  // Sul sito la misura la dà il CSS (vedi scripts/prepara-web.mjs).
  const sotto = Platform.OS === 'web' ? ('max(14px, calc(var(--basso, 0px) - 8px))' as unknown as number) : Math.max(14, bottom - 8);
  return (
    <Tabs
      screenListeners={({ navigation, route }) => ({
        tabPress: (e) => {
          if (navigation.isFocused()) return;
          if (Platform.OS !== 'web') { alCambioSezione.forEach((f) => f()); return; }
          e.preventDefault(); // sul sito cambiamo sezione noi, con una dissolvenza
          conTransizione('sezione', () => { alCambioSezione.forEach((f) => f()); navigation.navigate(route.name); });
        },
      })}
      screenOptions={{
        headerShown: false,
        tabBarLabelPosition: 'below-icon',
        tabBarActiveTintColor: C.yellow,
        tabBarInactiveTintColor: C.grey,
        tabBarStyle: {
          position: 'absolute', bottom: sotto, height: 68, paddingTop: 7, paddingBottom: 7,
          marginHorizontal: margine, borderRadius: 24, backgroundColor: C.tabBar, borderTopWidth: 0,
          borderWidth: 1, borderColor: C.hair, elevation: 12, shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 20, shadowOffset: { width: 0, height: 8 },
        },
        tabBarLabelStyle: { fontFamily: F.bold, fontSize: 10, lineHeight: 15 },
        sceneStyle: { backgroundColor: C.bg },
      }}
    >
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{ title: t.title, tabBarIcon: ({ color, size }) => <Feather name={t.icon} size={size - 2} color={color as string} /> }}
        />
      ))}
    </Tabs>
  );
}
