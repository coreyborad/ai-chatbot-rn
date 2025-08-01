// app/_layout.tsx

import { Drawer } from 'expo-router/drawer';

export default function Layout() {
  return (
    <Drawer>
      <Drawer.Screen name="index" options={{ title: '🏠 首頁' }} />
      <Drawer.Screen name="profile" options={{ title: '👤 個人' }} />
    </Drawer>
  );
}