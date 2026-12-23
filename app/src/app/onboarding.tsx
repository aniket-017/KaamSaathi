import React, { useRef, useState } from 'react';
import { Animated, Dimensions, FlatList, Image, Platform, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, gradients, radius } from '../theme';
import { Wordmark } from '../components/Logo';
import { T, Tap, tap } from '../components/ui';
import { art } from '../assets';
import { useStore } from '../store/AppStore';

const W = Math.min(Dimensions.get('window').width, 480);

const slides = [
  {
    img: art.owner,
    kicker: 'For the owner',
    title: 'Every job.\nOne look.',
    body: 'See which order is on track, which is at risk and where work is stuck — without making a single phone call.',
  },
  {
    img: art.worker,
    kicker: 'For the shop floor',
    title: 'Update in\n10 seconds.',
    body: 'One photo or a voice note in Marathi, Hindi or English. Proof from the floor, not “ho jayega sir”.',
  },
  {
    img: art.client,
    kicker: 'For your clients',
    title: 'Clients see it\nlive.',
    body: 'Share one link. Your client watches their order move stage by stage — and stops calling you.',
  },
];

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const [i, setI] = useState(0);
  const [pickRole, setPickRole] = useState(false);
  const [role, setRole] = useState<'owner' | 'supervisor'>('owner');
  const list = useRef<FlatList>(null);
  const x = useRef(new Animated.Value(0)).current;
  const { dispatch } = useStore();

  const next = () => {
    tap('medium');
    if (i < slides.length - 1) {
      list.current?.scrollToIndex({ index: i + 1, animated: true });
      setI(i + 1);
    } else setPickRole(true);
  };

  const finish = () => {
    tap('success');
    dispatch({ type: 'onboard', role });
    router.replace('/home');
  };

  if (pickRole) {
    return (
      <LinearGradient colors={gradients.night} style={{ flex: 1, paddingTop: insets.top + 24, paddingHorizontal: 24, paddingBottom: insets.bottom + 24 }}>
        <Wordmark light />
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <T w="extrabold" size={32} color="#fff" style={{ lineHeight: 38 }}>Namaste! 🙏{'\n'}Who is using KaamSaathi?</T>
          <T size={15} color="rgba(255,255,255,0.65)" style={{ marginTop: 10, lineHeight: 22 }}>
            We'll set up the right home screen for you. You can switch anytime.
          </T>
          <View style={{ gap: 14, marginTop: 30 }}>
            {([
              { k: 'owner', icon: 'briefcase', t: 'I run the business', s: 'See every job, every delay, every rupee at stake' },
              { k: 'supervisor', icon: 'construct', t: 'I run the shop floor', s: 'Update stages, raise issues, accept handovers' },
            ] as const).map((o) => {
              const on = role === o.k;
              return (
                <Tap key={o.k} onPress={() => setRole(o.k)} style={{
                  flexDirection: 'row', alignItems: 'center', gap: 14, padding: 18, borderRadius: radius.lg,
                  backgroundColor: on ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.05)',
                  borderWidth: 1.5, borderColor: on ? '#FFB47D' : 'rgba(255,255,255,0.12)',
                }}>
                  <View style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: on ? colors.saffron : 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' }}>
                    <Ionicons name={o.icon} size={22} color="#fff" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <T w="bold" size={16} color="#fff">{o.t}</T>
                    <T size={13} color="rgba(255,255,255,0.6)" style={{ marginTop: 2 }}>{o.s}</T>
                  </View>
                  <Ionicons name={on ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={on ? '#FFB47D' : 'rgba(255,255,255,0.3)'} />
                </Tap>
              );
            })}
          </View>
        </View>
        <Tap onPress={finish} style={{ borderRadius: radius.lg, overflow: 'hidden' }}>
          <LinearGradient colors={gradients.sunrise} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingVertical: 18, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
            <T w="extrabold" size={16} color="#fff">Let's start</T>
            <Ionicons name="arrow-forward" size={18} color="#fff" />
          </LinearGradient>
        </Tap>
      </LinearGradient>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#FBF8F3', paddingTop: insets.top + 10 }}>
      <View style={{ paddingHorizontal: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Wordmark size={19} />
        <Tap onPress={() => setPickRole(true)}><T w="semibold" color={colors.textSoft}>Skip</T></Tap>
      </View>

      <Animated.FlatList
        ref={list}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(_, k) => String(k)}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x } } }], { useNativeDriver: false })}
        onMomentumScrollEnd={(e) => setI(Math.round(e.nativeEvent.contentOffset.x / W))}
        getItemLayout={(_, index) => ({ length: W, offset: W * index, index })}
        style={{ flexGrow: 0 }}
        renderItem={({ item, index }) => {
          const inR = [(index - 1) * W, index * W, (index + 1) * W];
          return (
            <View style={{ width: W, paddingHorizontal: 24 }}>
              <Animated.View style={{
                height: W * 1.0, borderRadius: radius.xl, overflow: 'hidden', marginTop: 18,
                transform: [{ scale: x.interpolate({ inputRange: inR, outputRange: [0.9, 1, 0.9], extrapolate: 'clamp' }) }],
              }}>
                <Image source={item.img} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
              </Animated.View>
              <T w="bold" size={13} color={colors.saffron} style={{ marginTop: 26, letterSpacing: 1.2, textTransform: 'uppercase' }}>{item.kicker}</T>
              <T w="extrabold" size={34} style={{ marginTop: 8, lineHeight: 40, letterSpacing: -1 }}>{item.title}</T>
              <T size={15} color={colors.textMid} style={{ marginTop: 12, lineHeight: 23 }}>{item.body}</T>
            </View>
          );
        }}
      />

      <View style={{ flex: 1 }} />
      <View style={{ paddingHorizontal: 24, paddingBottom: insets.bottom + 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {slides.map((_, k) => (
            <View key={k} style={{ height: 8, width: k === i ? 26 : 8, borderRadius: 8, backgroundColor: k === i ? colors.violet : colors.lineStrong }} />
          ))}
        </View>
        <Tap onPress={next} style={{ borderRadius: radius.pill, overflow: 'hidden' }}>
          <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingHorizontal: 26, height: 56, borderRadius: radius.pill, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <T w="extrabold" size={15} color="#fff">{i === slides.length - 1 ? 'Get started' : 'Next'}</T>
            <Ionicons name="arrow-forward" size={18} color="#fff" />
          </LinearGradient>
        </Tap>
      </View>
    </View>
  );
}
