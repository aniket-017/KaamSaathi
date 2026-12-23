import React, { useEffect, useMemo, useState } from 'react';
import { Image, ScrollView, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, font, Health, healthMeta, radius } from '../../theme';
import { Chip, Rise, T } from '../../components/ui';
import { JobCard } from '../../components/JobCard';
import { healthOf, useStore } from '../../store/AppStore';
import { art } from '../../assets';

type F = 'all' | Health;

export default function Jobs() {
  const insets = useSafeAreaInsets();
  const { state } = useStore();
  const params = useLocalSearchParams<{ f?: string }>();
  const [f, setF] = useState<F>('all');
  const [q, setQ] = useState('');

  useEffect(() => {
    if (params.f) setF(params.f as F);
  }, [params.f]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: 0, ontrack: 0, risk: 0, stuck: 0, done: 0 };
    state.jobs.forEach((j) => { c[healthOf(j)]++; if (healthOf(j) !== 'done') c.all++; });
    return c;
  }, [state.jobs]);

  const list = state.jobs
    .filter((j) => (f === 'all' ? healthOf(j) !== 'done' : healthOf(j) === f))
    .filter((j) => {
      const s = `${j.title} ${j.client.company} ${j.code} ${j.client.name}`.toLowerCase();
      return s.includes(q.toLowerCase());
    })
    .sort((a, b) => {
      const rank: Record<Health, number> = { stuck: 0, risk: 1, ontrack: 2, done: 3 };
      return rank[healthOf(a)] - rank[healthOf(b)] || a.dueAt - b.dueAt;
    });

  const filters: { k: F; label: string }[] = [
    { k: 'all', label: `Active ${counts.all}` },
    { k: 'stuck', label: `Stuck ${counts.stuck}` },
    { k: 'risk', label: `At risk ${counts.risk}` },
    { k: 'ontrack', label: `On track ${counts.ontrack}` },
    { k: 'done', label: `Delivered ${counts.done}` },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + 12 }}>
      <View style={{ paddingHorizontal: 20 }}>
        <T w="extrabold" size={28}>Jobs</T>
        <T size={14} color={colors.textMid} style={{ marginTop: 2 }}>Every order, every stage, with proof</T>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.card, borderRadius: radius.md, paddingHorizontal: 14, height: 48, marginTop: 16, borderWidth: 1, borderColor: colors.line }}>
          <Ionicons name="search" size={18} color={colors.textSoft} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search job, client or KS number"
            placeholderTextColor={colors.textSoft}
            style={{ flex: 1, fontFamily: font.medium, fontSize: 15, color: colors.text, outlineStyle: 'none' } as any}
          />
          {q.length > 0 && <Ionicons name="close-circle" size={18} color={colors.textSoft} onPress={() => setQ('')} />}
        </View>
      </View>

      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingVertical: 14 }}>
          {filters.map((x) => (
            <Chip key={x.k} label={x.label} active={f === x.k} onPress={() => setF(x.k)} color={x.k === 'all' ? colors.ink : healthMeta[x.k as Health].color} />
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 130, gap: 12 }} showsVerticalScrollIndicator={false}>
        {list.map((j, i) => (
          <Rise key={`${f}-${j.id}`} i={i}>
            <JobCard job={j} />
          </Rise>
        ))}
        {list.length === 0 && (
          <View style={{ alignItems: 'center', paddingTop: 20 }}>
            <Image source={art.empty} style={{ width: 220, height: 220, borderRadius: 30 }} />
            <T w="extrabold" size={18} style={{ marginTop: 16 }}>{f === 'stuck' ? 'Nothing is stuck 🎉' : 'No jobs here'}</T>
            <T size={14} color={colors.textMid} style={{ marginTop: 4, textAlign: 'center' }}>
              {f === 'stuck' ? 'Your floor is moving. Enjoy the chai.' : 'Try another filter or search.'}
            </T>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
