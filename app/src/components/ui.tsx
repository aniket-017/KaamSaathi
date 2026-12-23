import React, { useEffect, useRef } from 'react';
import { Animated, Platform, Pressable, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, Defs, LinearGradient as SvgGrad, Stop } from 'react-native-svg';
import { colors, font, Health, healthMeta, radius, shadow } from '../theme';
import { personById } from '../data/seed';

export const tap = (kind: 'light' | 'medium' | 'success' | 'warning' = 'light') => {
  if (Platform.OS === 'web') return;
  if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  else if (kind === 'warning') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  else Haptics.impactAsync(kind === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
};

/** Pressable that gently shrinks on press — every tap feels physical. */
export function Tap({
  children, onPress, style, scale = 0.97, haptic = true, disabled,
}: { children: React.ReactNode; onPress?: () => void; style?: StyleProp<ViewStyle>; scale?: number; haptic?: boolean; disabled?: boolean }) {
  const v = useRef(new Animated.Value(1)).current;
  const to = (n: number) => Animated.spring(v, { toValue: n, useNativeDriver: Platform.OS !== 'web', speed: 40, bounciness: 6 }).start();
  const flat = (StyleSheet.flatten(style) || {}) as ViewStyle;
  const outer: ViewStyle = {
    ...(flat.flex !== undefined ? { flex: flat.flex } : {}),
    ...(flat.alignSelf ? { alignSelf: flat.alignSelf } : {}),
  };
  return (
    <Pressable
      style={outer}
      disabled={disabled}
      onPressIn={() => to(scale)}
      onPressOut={() => to(1)}
      onPress={() => {
        if (haptic) tap();
        onPress?.();
      }}
    >
      <Animated.View style={[style, { transform: [{ scale: v }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

export function T({ style, children, w = 'medium', size = 14, color = colors.text, numberOfLines }: {
  style?: StyleProp<TextStyle>; children: React.ReactNode; w?: keyof typeof font; size?: number; color?: string; numberOfLines?: number;
}) {
  return (
    <Text numberOfLines={numberOfLines} style={[{ fontFamily: font[w], fontSize: size, color, letterSpacing: size > 20 ? -0.5 : -0.1 }, style]}>
      {children}
    </Text>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ backgroundColor: colors.card, borderRadius: radius.lg, padding: 16, ...shadow.card }, style]}>{children}</View>;
}

export function StatusPill({ health, small }: { health: Health; small?: boolean }) {
  const m = healthMeta[health];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: m.soft, paddingHorizontal: small ? 8 : 10, paddingVertical: small ? 3 : 5, borderRadius: radius.pill }}>
      <PulseDot color={m.color} live={health === 'stuck'} size={small ? 6 : 7} />
      <T w="bold" size={small ? 11 : 12} color={m.color}>{m.label}</T>
    </View>
  );
}

export function PulseDot({ color, live, size = 8 }: { color: string; live?: boolean; size?: number }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!live) return;
    const loop = Animated.loop(Animated.timing(a, { toValue: 1, duration: 1400, useNativeDriver: Platform.OS !== 'web' }));
    loop.start();
    return () => loop.stop();
  }, [live]);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {live && (
        <Animated.View
          style={{
            position: 'absolute', width: size, height: size, borderRadius: size, backgroundColor: color,
            opacity: a.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }),
            transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [1, 2.8] }) }],
          }}
        />
      )}
      <View style={{ width: size, height: size, borderRadius: size, backgroundColor: color }} />
    </View>
  );
}

export function Avatar({ id, size = 32, ring }: { id: string; size?: number; ring?: string }) {
  const p = personById(id);
  const initials = p.name.split(' ').map((s) => s[0]).join('').slice(0, 2);
  return (
    <View
      style={{
        width: size, height: size, borderRadius: size / 2, backgroundColor: p.color,
        alignItems: 'center', justifyContent: 'center', borderWidth: ring ? 2 : 0, borderColor: ring,
      }}
    >
      <T w="bold" size={size * 0.38} color="#fff">{initials}</T>
    </View>
  );
}

/** Segmented stage bar: one segment per stage, coloured by its state. */
export function StageBar({ stages, height = 6 }: { stages: { status: string }[]; height?: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 3 }}>
      {stages.map((s, i) => {
        const c = s.status === 'done' ? colors.violet : s.status === 'stuck' ? colors.red : s.status === 'active' ? colors.saffron : colors.line;
        return <View key={i} style={{ flex: 1, height, borderRadius: height, backgroundColor: c }} />;
      })}
    </View>
  );
}

/** Animated progress ring with gradient stroke. */
export function Ring({ value, size = 120, stroke = 12, children, track = 'rgba(255,255,255,0.18)', from = '#FFB47D', to = '#FFFFFF' }: {
  value: number; size?: number; stroke?: number; children?: React.ReactNode; track?: string; from?: string; to?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const anim = useRef(new Animated.Value(0)).current;
  const [v, setV] = React.useState(0);
  useEffect(() => {
    const id = anim.addListener(({ value }) => setV(value));
    Animated.timing(anim, { toValue: value, duration: 1100, useNativeDriver: false }).start();
    return () => anim.removeListener(id);
  }, [value]);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Defs>
          <SvgGrad id="rg" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={from} />
            <Stop offset="1" stopColor={to} />
          </SvgGrad>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2} cy={size / 2} r={r} stroke="url(#rg)" strokeWidth={stroke} fill="none"
          strokeDasharray={`${c} ${c}`} strokeDashoffset={c * (1 - v)} strokeLinecap="round"
        />
      </Svg>
      {children}
    </View>
  );
}

export function SectionHeader({ title, action, onAction, count }: { title: string; action?: string; onAction?: () => void; count?: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 26, marginBottom: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <T w="extrabold" size={18}>{title}</T>
        {count !== undefined && (
          <View style={{ backgroundColor: colors.violetSoft, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 2 }}>
            <T w="bold" size={12} color={colors.violet}>{count}</T>
          </View>
        )}
      </View>
      {action && (
        <Tap onPress={onAction} style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
          <T w="semibold" size={13} color={colors.violet}>{action}</T>
          <Ionicons name="chevron-forward" size={14} color={colors.violet} />
        </Tap>
      )}
    </View>
  );
}

export function IconBubble({ name, color, bg, size = 40 }: { name: any; color: string; bg: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.34, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={name} size={size * 0.5} color={color} />
    </View>
  );
}

export function Chip({ label, active, onPress, icon, color = colors.violet }: { label: string; active?: boolean; onPress?: () => void; icon?: any; color?: string }) {
  return (
    <Tap
      onPress={onPress}
      style={{
        flexDirection: 'row', alignItems: 'center', gap: 6,
        paddingHorizontal: 14, paddingVertical: 9, borderRadius: radius.pill,
        backgroundColor: active ? color : colors.card,
        borderWidth: 1, borderColor: active ? color : colors.line,
      }}
    >
      {icon && <Ionicons name={icon} size={15} color={active ? '#fff' : colors.textMid} />}
      <T w="semibold" size={13} color={active ? '#fff' : colors.textMid}>{label}</T>
    </Tap>
  );
}

/** Fade + rise in, staggered by index. Makes every list feel alive on open. */
export function Rise({ children, i = 0, style }: { children: React.ReactNode; i?: number; style?: StyleProp<ViewStyle> }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(a, { toValue: 1, duration: 420, delay: 60 * i, useNativeDriver: Platform.OS !== 'web' }).start();
  }, []);
  return (
    <Animated.View style={[style, { opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}
