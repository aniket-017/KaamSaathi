import React, { useState } from 'react';
import { Image, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, shadow } from '../../theme';
import { Avatar, Chip, PulseDot, Rise, T, Tap } from '../../components/ui';
import { ago, useStore } from '../../store/AppStore';
import { DAY, personById } from '../../data/seed';
import { FeedEvent } from '../../data/types';
import { img } from '../../assets';

const kindMeta: Record<FeedEvent['kind'], { verb: string; icon: any; color: string; bg: string }> = {
  done: { verb: 'finished', icon: 'checkmark-circle', color: colors.green, bg: colors.greenSoft },
  progress: { verb: 'updated', icon: 'camera', color: colors.blue, bg: colors.blueSoft },
  stuck: { verb: 'raised an issue on', icon: 'alert-circle', color: colors.red, bg: colors.redSoft },
  accepted: { verb: 'accepted handover for', icon: 'swap-horizontal', color: colors.violet, bg: colors.violetSoft },
  rejected: { verb: 'rejected handover for', icon: 'arrow-undo', color: colors.amber, bg: colors.amberSoft },
  resolved: { verb: 'cleared the issue on', icon: 'sparkles', color: colors.green, bg: colors.greenSoft },
  started: { verb: 'started', icon: 'play-circle', color: colors.saffron, bg: colors.saffronSoft },
};

export default function Activity() {
  const insets = useSafeAreaInsets();
  const { state } = useStore();
  const [f, setF] = useState<'all' | 'proof' | 'issues'>('all');

  const feed = state.feed.filter((e) => (f === 'proof' ? !!e.photo : f === 'issues' ? e.kind === 'stuck' || e.kind === 'rejected' : true));
  const startToday = new Date(); startToday.setHours(0, 0, 0, 0);
  const groups: { title: string; items: FeedEvent[] }[] = [
    { title: 'Today', items: feed.filter((e) => e.at >= startToday.getTime()) },
    { title: 'Yesterday', items: feed.filter((e) => e.at < startToday.getTime() && e.at >= startToday.getTime() - DAY) },
    { title: 'Earlier this week', items: feed.filter((e) => e.at < startToday.getTime() - DAY) },
  ].filter((g) => g.items.length);

  let n = 0;
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + 12 }}>
      <View style={{ paddingHorizontal: 20, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <T w="extrabold" size={28}>Live floor</T>
            <PulseDot color={colors.green} live size={9} />
          </View>
          <T size={14} color={colors.textMid} style={{ marginTop: 2 }}>Every update, straight from the shop floor</T>
        </View>
      </View>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingVertical: 14 }}>
          <Chip label="Everything" active={f === 'all'} onPress={() => setF('all')} color={colors.ink} />
          <Chip label="Photo proof" icon="images-outline" active={f === 'proof'} onPress={() => setF('proof')} />
          <Chip label="Issues" icon="alert-circle-outline" active={f === 'issues'} onPress={() => setF('issues')} color={colors.red} />
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 130 }} showsVerticalScrollIndicator={false}>
        {groups.map((g) => (
          <View key={g.title}>
            <T w="bold" size={12} color={colors.textSoft} style={{ textTransform: 'uppercase', letterSpacing: 1, marginTop: 8, marginBottom: 10 }}>{g.title}</T>
            {g.items.map((e) => {
              const job = state.jobs.find((j) => j.id === e.jobId)!;
              const stage = job.stages.find((s) => s.id === e.stageId)!;
              const p = personById(e.by);
              const m = kindMeta[e.kind];
              return (
                <Rise key={e.id} i={Math.min(n++, 8)}>
                  <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>
                    <View style={{ alignItems: 'center' }}>
                      <Avatar id={p.id} size={38} />
                      <View style={{ position: 'absolute', top: 24, right: -4, backgroundColor: '#fff', borderRadius: 10 }}>
                        <Ionicons name={m.icon} size={18} color={m.color} />
                      </View>
                    </View>
                    <Tap onPress={() => router.push(`/job/${job.id}`)} style={{ flex: 1, backgroundColor: colors.card, borderRadius: radius.lg, padding: 14, ...shadow.card }}>
                      <T size={14} style={{ lineHeight: 20 }}>
                        <T w="bold" size={14}>{p.name.split(' ')[0]}</T> {m.verb} <T w="bold" size={14}>{stage.name}</T>
                      </T>
                      <T size={12} color={colors.textSoft} style={{ marginTop: 2 }}>{job.title} · {job.code} · {ago(e.at)}</T>
                      <T size={13} color={colors.textMid} style={{ marginTop: 8, lineHeight: 19 }}>{e.text}</T>
                      {e.photo && (
                        <View style={{ marginTop: 10, borderRadius: radius.md, overflow: 'hidden' }}>
                          <Image source={img(e.photo)} style={{ width: '100%', height: 170 }} />
                          <View style={{ position: 'absolute', left: 8, bottom: 8, flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(20,17,46,0.72)', borderRadius: 99, paddingHorizontal: 9, paddingVertical: 4 }}>
                            <Ionicons name="shield-checkmark" size={12} color="#5EEAA0" />
                            <T w="semibold" size={11} color="#fff">Live photo · Shed 2 · {new Date(e.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</T>
                          </View>
                        </View>
                      )}
                    </Tap>
                  </View>
                </Rise>
              );
            })}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
