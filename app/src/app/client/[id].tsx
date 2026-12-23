import React, { useState } from 'react';
import { Image, ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, gradients, radius, shadow } from '../../theme';
import { Ring, Rise, T, Tap, tap } from '../../components/ui';
import { LogoMark } from '../../components/Logo';
import { healthOf, progress, shortDate, useJob } from '../../store/AppStore';
import { company } from '../../data/seed';
import { img } from '../../assets';

export default function ClientView() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const job = useJob(id);
  const insets = useSafeAreaInsets();
  const [copied, setCopied] = useState(false);
  if (!job) return null;

  const h = healthOf(job);
  const pct = Math.round(progress(job) * 100);
  const gallery = job.stages.filter((s) => s.proof?.photo).reverse();
  const delayed = h === 'stuck' || h === 'risk';

  return (
    <View style={{ flex: 1, backgroundColor: '#F3F2F8' }}>
      {/* Owner toolbar */}
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 12, backgroundColor: colors.ink, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Tap onPress={() => router.back()} style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="chevron-back" size={20} color="#fff" />
        </Tap>
        <View style={{ flex: 1 }}>
          <T w="bold" size={13} color="#fff">Client link preview</T>
          <T size={11} color="rgba(255,255,255,0.55)">This is exactly what {job.client.name.split(' ')[0]} sees</T>
        </View>
        <Tap onPress={() => { tap('success'); setCopied(true); setTimeout(() => setCopied(false), 1800); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#25D366', borderRadius: 99, paddingHorizontal: 12, paddingVertical: 8 }}>
          <Ionicons name={copied ? 'checkmark' : 'logo-whatsapp'} size={15} color="#fff" />
          <T w="bold" size={12} color="#fff">{copied ? 'Link copied' : 'Send'}</T>
        </Tap>
      </View>

      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        {/* Browser chrome hint */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'center', backgroundColor: '#fff', borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6, marginBottom: 16, borderWidth: 1, borderColor: colors.line }}>
          <Ionicons name="lock-closed" size={11} color={colors.green} />
          <T size={12} color={colors.textMid}>kaamsaathi.in/t/{job.code.toLowerCase()}-x7f2</T>
        </View>

        <Rise>
          <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: radius.xl, padding: 22, ...shadow.lift }}>
            <T w="bold" size={12} color="rgba(255,255,255,0.7)" style={{ letterSpacing: 1, textTransform: 'uppercase' }}>{company.name}</T>
            <T w="extrabold" size={24} color="#fff" style={{ marginTop: 6 }}>Hello {job.client.name.split(' ')[0]} 👋</T>
            <T size={14} color="rgba(255,255,255,0.8)" style={{ marginTop: 4 }}>Here's the live status of your order</T>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18, marginTop: 20 }}>
              <Ring value={progress(job)} size={104} stroke={11}>
                <T w="extrabold" size={26} color="#fff">{pct}%</T>
              </Ring>
              <View style={{ flex: 1, gap: 10 }}>
                <View>
                  <T size={12} color="rgba(255,255,255,0.65)">Order</T>
                  <T w="extrabold" size={16} color="#fff">{job.title} · {job.qty}</T>
                </View>
                <View>
                  <T size={12} color="rgba(255,255,255,0.65)">{h === 'done' ? 'Delivered on' : 'Expected delivery'}</T>
                  <T w="extrabold" size={16} color="#fff">{shortDate(job.dueAt)}</T>
                </View>
              </View>
            </View>
          </LinearGradient>
        </Rise>

        {delayed && (
          <View style={{ marginTop: 14, flexDirection: 'row', gap: 10, backgroundColor: colors.amberSoft, borderRadius: radius.lg, padding: 14 }}>
            <Ionicons name="information-circle" size={20} color={colors.amber} />
            <T size={13} color="#8A5A00" style={{ flex: 1, lineHeight: 19 }}>
              A small delay at one stage. Our team is on it and will update this page as soon as work moves.
            </T>
          </View>
        )}

        <T w="extrabold" size={17} style={{ marginTop: 24, marginBottom: 12 }}>Progress</T>
        <View style={{ backgroundColor: '#fff', borderRadius: radius.lg, padding: 16, ...shadow.card }}>
          {job.stages.map((s, i) => {
            const done = s.status === 'done';
            const now = s.status === 'active' || s.status === 'stuck';
            return (
              <View key={s.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9, borderTopWidth: i ? 1 : 0, borderTopColor: colors.line }}>
                <View style={{ width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? colors.violet : now ? colors.saffronSoft : colors.bg, borderWidth: now ? 2 : 0, borderColor: colors.saffron }}>
                  {done ? <Ionicons name="checkmark" size={15} color="#fff" /> : now ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.saffron }} /> : null}
                </View>
                <T w={now ? 'extrabold' : 'semibold'} size={14} color={done || now ? colors.text : colors.textSoft} style={{ flex: 1 }}>{s.name}</T>
                <T w="semibold" size={12} color={done ? colors.textMid : now ? colors.saffron : colors.textSoft}>
                  {done ? shortDate(s.doneAt!) : now ? 'In progress' : 'Upcoming'}
                </T>
              </View>
            );
          })}
        </View>

        {gallery.length > 0 && (
          <>
            <T w="extrabold" size={17} style={{ marginTop: 24, marginBottom: 12 }}>Photos from the floor</T>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
              {gallery.map((s) => (
                <View key={s.id} style={{ width: 200, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: '#fff', ...shadow.card }}>
                  <Image source={img(s.proof!.photo!)} style={{ width: 200, height: 140 }} />
                  <View style={{ padding: 10 }}>
                    <T w="bold" size={13}>{s.name}</T>
                    <T size={11} color={colors.textSoft}>{shortDate(s.proof!.at)}</T>
                  </View>
                </View>
              ))}
            </ScrollView>
          </>
        )}

        <View style={{ alignItems: 'center', marginTop: 30, gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <LogoMark size={22} />
            <T w="semibold" size={12} color={colors.textSoft}>Live tracking by KaamSaathi</T>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
