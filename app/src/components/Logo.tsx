import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { colors, font } from '../theme';

/** The KaamSaathi mark: three stage-dots on a rising path that ends in a tick. */
export function LogoMark({ size = 44, mono = false }: { size?: number; mono?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Defs>
        <LinearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#3A2FD9" />
          <Stop offset="0.6" stopColor="#6A4BFF" />
          <Stop offset="1" stopColor="#9B6BFF" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="64" height="64" rx="18" fill={mono ? 'rgba(255,255,255,0.16)' : 'url(#lg)'} />
      <Path
        d="M14 44 C 22 44, 22 34, 29 34 S 36 26, 41 26"
        stroke="#FFFFFF"
        strokeOpacity={0.55}
        strokeWidth={3.2}
        strokeLinecap="round"
        fill="none"
      />
      <Circle cx="14" cy="44" r="4.2" fill="#FFFFFF" />
      <Circle cx="29" cy="34" r="4.2" fill="#FFFFFF" />
      <Path d="M38 25.5 L 44 31.5 L 53 18" stroke={mono ? '#FFFFFF' : '#FFB47D'} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

export function Wordmark({ light = false, size = 22 }: { light?: boolean; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <LogoMark size={size * 1.6} mono={light} />
      <Text style={{ fontFamily: font.extrabold, fontSize: size, color: light ? colors.white : colors.ink, letterSpacing: -0.6 }}>
        Kaam<Text style={{ color: light ? '#FFB47D' : colors.violet }}>Saathi</Text>
      </Text>
    </View>
  );
}
