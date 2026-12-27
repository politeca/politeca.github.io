import { Tabs } from 'expo-router/js-tabs';

import { C } from '@/theme';

// Le cinque sezioni. Il menu in basso è components/Menu.tsx: si vede anche nelle altre pagine.
export default function TabsLayout() {
  return (
    <Tabs tabBar={() => null} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: C.bg } }}>
      {['index', 'vota', 'leggi', 'parlamento', 'altro'].map((nome) => <Tabs.Screen key={nome} name={nome} />)}
    </Tabs>
  );
}
