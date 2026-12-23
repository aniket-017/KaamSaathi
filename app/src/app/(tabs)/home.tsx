import React from 'react';
import { Image, ScrollView, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, gradients, healthMeta, radius, shadow } from '../../theme';
import { Avatar, Card, IconBubble, PulseDot, Ring, Rise, SectionHeader, T, Tap } from '../../components/ui';
import { LogoMark } from '../../components/Logo';
import { JobCard } from '../../components/JobCard';
import { ago, currentStage, healthOf, inr, useStore, useSummary } from '../../store/AppStore';
import { company, personById, reasons } from '../../data/seed';
import { img } from '../../assets';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Shubh prabhat';
  if (h < 17) return 'Namaste';
  return 'Shubh sandhya';
}

export default function Home() {
  const insets = useSafeAreaInsets();
  const { state } = useStore();
  const { active, by, score, todayUpdates, atStake } = useSummary();

  const attention = active
    .filter((j) => healthOf(j) === 'stuck' || healthOf(j) === 'risk')
    .sort((a, b) => (healthOf(a) === 'stuck' ? -1 : 1) - (healthOf(b) === 'stuck' ? -1 : 1));
  const handovers = active.filter((j) => currentStage(j)?.handover === 'pending');
  const sorted = [...active].sort((a, b) => a.dueAt - b.dueAt);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: 130 }} showsVerticalScrollIndicator={false}>
      {/* ---------- Hero ---------- */}
      <LinearGradient colors={gradients.night} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingTop: insets.top + 14, paddingHorizontal: 20, paddingBottom: 92, borderBottomLeftRadius: 34, borderBottomRightRadius: 34 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <LogoMark size={40} mono />
            <View>
              <T size={13} color="rgba(255,255,255,0.6)">{greeting()},</T>
              <T w="extrabold" size={20} color="#fff">{company.owner} 👋</T>
            </View>
          </View>
          <Tap onPress={() => router.push('/activity')} style={{ width: 44, height: 44, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="notifications-outline" size={21} color="#fff" />
            {by.stuck > 0 && <View style={{ position: 'absolute', top: 10, right: 11, width: 9, height: 9, borderRadius: 5, backgroundColor: colors.saffron, borderWidth: 1.5, borderColor: colors.indigo }} />}
          </Tap>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 26, gap: 20 }}>
          <Ring value={score / 100} size={124} stroke={13}>
            <T w="extrabold" size={32} color="#fff">{score}</T>
            <T w="semibold" size={11} color="rgba(255,255,255,0.6)" style={{ marginTop: -2 }}>health score</T>
          </Ring>
          <View style={{ flex: 1 }}>
            <T w="bold" size={12} color="#FFB47D" style={{ letterSpacing: 1, textTransform: 'uppercase' }}>Aaj ka haal</T>
            <T w="extrabold" size={21} color="#fff" style={{ marginTop: 4, lineHeight: 27 }}>
              {by.stuck === 0 && by.risk === 0 ? 'Sab kuch time pe hai ✨' : `${by.stuck + by.risk} of ${active.length} jobs need you`}
            </T>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 }}>
              <PulseDot color="#5EEAA0" live size={7} />
              <T size={12} color="rgba(255,255,255,0.65)">{todayUpdates} live updates today</T>
            </View>
          </View>
        </View>
      </LinearGradient>

      {/* ---------- Status tiles ---------- */}
      <View style={{ flexDirection: 'row', gap: 10, marginHorizontal: 20, marginTop: -60 }}>
        {(['ontrack', 'risk', 'stuck'] as const).map((k, i) => (
          <Rise key={k} i={i} style={{ flex: 1 }}>
            <Tap onPress={() => router.push({ pathname: '/jobs', params: { f: k } })} style={{ backgroundColor: colors.card, borderRadius: radius.lg, padding: 14, ...shadow.card }}>
              <View style={{ width: 30, height: 30, borderRadius: 10, backgroundColor: healthMeta[k].soft, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={k === 'ontrack' ? 'checkmark' : k === 'risk' ? 'time' : 'alert'} size={17} color={healthMeta[k].color} />
              </View>
              <T w="extrabold" size={28} style={{ marginTop: 10 }}>{by[k]}</T>
              <T w="semibold" size={12} color={colors.textMid}>{healthMeta[k].label}</T>
            </Tap>
          </Rise>
        ))}
      </View>

      <View style={{ paddingHorizontal: 20 }}>
        {/* ---------- Money at stake ---------- */}
        {atStake > 0 && (
          <Rise i={3}>
            <View style={{ marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.saffronSoft, borderRadius: radius.lg, padding: 14, borderWidth: 1, borderColor: '#FFE0C7' }}>
              <IconBubble name="wallet-outline" color={colors.saffron} bg="#FFE3CC" size={38} />
              <View style={{ flex: 1 }}>
                <T w="extrabold" size={15}>{inr(atStake)} of orders at risk</T>
                <T size={12} color={colors.textMid}>Clear the stuck stages to protect this money</T>
              </View>
            </View>
          </Rise>
        )}

        {/* ---------- Needs attention ---------- */}
        {attention.length > 0 && (
          <>
            <SectionHeader title="Needs your attention" count={attention.length} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 12 }}>
              {attention.map((j, i) => {
                const cur = currentStage(j)!;
                const h = healthOf(j);
                const m = healthMeta[h];
                const p = personById(cur.owner);
                return (
                  <Rise key={j.id} i={i}>
                    <Tap onPress={() => router.push(`/job/${j.id}`)} style={{ width: 270, backgroundColor: colors.card, borderRadius: radius.lg, overflow: 'hidden', ...shadow.card }}>
                      <View style={{ height: 112, backgroundColor: m.soft }}>
                        {cur.blocker?.photo ? (
                          <Image source={img(cur.blocker.photo)} style={{ width: '100%', height: '100%' }} />
                        ) : (
                          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                            <Ionicons name={(cur.blocker ? reasons[cur.blocker.reason].icon : 'hourglass-outline') as any} size={42} color={m.color} />
                          </View>
                        )}
                        <LinearGradient colors={['transparent', 'rgba(20,17,46,0.55)']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 60 }} />
                        <View style={{ position: 'absolute', top: 10, left: 10, flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: m.color, borderRadius: 99, paddingHorizontal: 9, paddingVertical: 4 }}>
                          <PulseDot color="#fff" live={h === 'stuck'} size={6} />
                          <T w="bold" size={11} color="#fff">{h === 'stuck' ? `Stuck ${ago(cur.blocker!.since).replace(' ago', '')}` : 'Running late'}</T>
                        </View>
                        <T w="bold" size={12} color="#fff" style={{ position: 'absolute', bottom: 8, left: 12 }}>{cur.name}</T>
                      </View>
                      <View style={{ padding: 14 }}>
                        <T w="extrabold" size={15} numberOfLines={1}>{j.title}</T>
                        <T size={12} color={colors.textMid} numberOfLines={1}>{j.client.company} · {j.code}</T>
                        <T size={13} color={colors.text} numberOfLines={2} style={{ marginTop: 8, lineHeight: 18 }}>
                          {cur.blocker ? `“${cur.blocker.note}”` : `${cur.name} was due ${ago(cur.dueAt)}. No “done” yet.`}
                        </T>
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <Avatar id={p.id} size={26} />
                            <T w="semibold" size={12} color={colors.textMid}>{p.name.split(' ')[0]}</T>
                          </View>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colors.greenSoft, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 99 }}>
                            <Ionicons name="call" size={12} color={colors.green} />
                            <T w="bold" size={12} color={colors.green}>Call</T>
                          </View>
                        </View>
                      </View>
                    </Tap>
                  </Rise>
                );
              })}
            </ScrollView>
          </>
        )}

        {/* ---------- Handovers ---------- */}
        {handovers.length > 0 && (
          <Rise i={2}>
            <Tap onPress={() => router.push(`/job/${handovers[0].id}`)} style={{ marginTop: 16 }}>
              <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: colors.violetSoft }}>
                <IconBubble name="swap-horizontal" color={colors.violet} bg={colors.violetSoft} />
                <View style={{ flex: 1 }}>
                  <T w="bold" size={14}>{handovers.length} handover waiting</T>
                  <T size={12} color={colors.textMid} numberOfLines={1}>
                    {currentStage(handovers[0])!.name} must accept {handovers[0].title}
                  </T>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textSoft} />
              </Card>
            </Tap>
          </Rise>
        )}

        {/* ---------- Jobs ---------- */}
        <SectionHeader title="Active jobs" count={active.length} action="See all" onAction={() => router.push('/jobs')} />
        <View style={{ gap: 12 }}>
          {sorted.slice(0, 5).map((j, i) => (
            <Rise key={j.id} i={i}>
              <JobCard job={j} />
            </Rise>
          ))}
        </View>

        {/* ---------- 7 pm summary preview ---------- */}
        <SectionHeader title="Your 7 pm WhatsApp summary" />
        <View style={{ backgroundColor: '#E7F8EF', borderRadius: radius.lg, padding: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Ionicons name="logo-whatsapp" size={18} color="#128C7E" />
            <T w="bold" size={13} color="#128C7E">KaamSaathi · daily at 7:00 pm</T>
          </View>
          <View style={{ backgroundColor: '#fff', borderRadius: 14, borderTopLeftRadius: 4, padding: 12 }}>
            <T size={13} style={{ lineHeight: 20 }}>
              <T w="bold" size={13}>Namaste {company.owner} ji 🙏{'\n'}</T>
              {active.length} jobs active. {by.ontrack} on track, {by.risk} at risk, {by.stuck} stuck.{'\n'}
              {attention.slice(0, 2).map((j) => {
                const c = currentStage(j)!;
                return `🔴 ${j.code} ${c.name}: ${c.blocker ? reasons[c.blocker.reason].label.toLowerCase() : 'running late'}\n`;
              })}
              ✅ {state.feed.filter((e) => e.kind === 'done' && Date.now() - e.at < 86400000).length} stages finished today.
            </T>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
