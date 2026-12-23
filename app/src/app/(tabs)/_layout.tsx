import React from 'react';
import { Platform, View } from 'react-native';
import { Tabs } from 'expo-router/js-tabs';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, gradients, shadow } from '../../theme';
import { T, Tap, tap } from '../../components/ui';
import { useSummary } from '../../store/AppStore';

const items: Record<string, { label: string; icon: any; on: any }> = {
  home: { label: 'Home', icon: 'grid-outline', on: 'grid' },
  jobs: { label: 'Jobs', icon: 'layers-outline', on: 'layers' },
  activity: { label: 'Live', icon: 'pulse-outline', on: 'pulse' },
  team: { label: 'Team', icon: 'people-outline', on: 'people' },
};

function TabBar({ state, navigation }: any) {
  const insets = useSafeAreaInsets();
  const { by } = useSummary();
  const routes = state.routes as { key: string; name: string }[];
  const left = routes.slice(0, 2);
  const right = routes.slice(2);

  const Item = ({ r }: { r: { key: string; name: string } }) => {
    const idx = routes.findIndex((x) => x.key === r.key);
    const focused = state.index === idx;
    const m = items[r.name];
    return (
      <Tap
        onPress={() => navigation.navigate(r.name)}
        style={{ alignItems: 'center', justifyContent: 'center', width: 62, paddingVertical: 6 }}
      >
        <View>
          <Ionicons name={focused ? m.on : m.icon} size={23} color={focused ? colors.violet : colors.textSoft} />
          {r.name === 'activity' && by.stuck > 0 && (
            <View style={{ position: 'absolute', top: -3, right: -8, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: colors.red, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, borderWidth: 2, borderColor: '#fff' }}>
              <T w="bold" size={9} color="#fff">{by.stuck}</T>
            </View>
          )}
        </View>
        <T w={focused ? 'bold' : 'semibold'} size={11} color={focused ? colors.violet : colors.textSoft} style={{ marginTop: 3 }}>{m.label}</T>
      </Tap>
    );
  };

  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' }}>
      <View
        style={{
          flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
          backgroundColor: 'rgba(255,255,255,0.97)', borderRadius: 30, marginHorizontal: 16,
          marginBottom: Math.max(insets.bottom, 12), paddingHorizontal: 10, height: 70, width: '92%', maxWidth: 460,
          borderWidth: 1, borderColor: colors.line, ...shadow.card, shadowOpacity: 0.12,
        }}
      >
        {left.map((r) => <Item key={r.key} r={r} />)}
        <Tap
          scale={0.9}
          onPress={() => { tap('medium'); router.push('/update'); }}
          style={{ marginTop: -34 }}
        >
          <LinearGradient
            colors={gradients.brand}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{ width: 64, height: 64, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: colors.bg, ...shadow.lift, ...(Platform.OS === 'web' ? { boxShadow: '0 12px 24px rgba(58,47,217,0.35)' } : {}) }}
          >
            <Ionicons name="add" size={32} color="#fff" />
          </LinearGradient>
        </Tap>
        {right.map((r) => <Item key={r.key} r={r} />)}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}>
      <Tabs.Screen name="home" />
      <Tabs.Screen name="jobs" />
      <Tabs.Screen name="activity" />
      <Tabs.Screen name="team" />
    </Tabs>
  );
}
