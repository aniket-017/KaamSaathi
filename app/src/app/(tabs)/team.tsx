import React from 'react';
import { ScrollView, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, gradients, radius, shadow } from '../../theme';
import { Avatar, Rise, T } from '../../components/ui';
import { people } from '../../data/seed';
import { currentStage, useStore } from '../../store/AppStore';

export default function Team() {
  const insets = useSafeAreaInsets();
  const { state } = useStore();
  const ranked = [...people].sort((a, b) => b.onTime - a.onTime || b.streak - a.streak);
  const champ = ranked[0];
  const podium = [ranked[1], ranked[0], ranked[2]];
  const workingOn = (id: string) =>
    state.jobs.filter((j) => currentStage(j)?.owner === id).map((j) => ({ job: j, stage: currentStage(j)! }));

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: 130 }} showsVerticalScrollIndicator={false}>
      <LinearGradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingTop: insets.top + 14, paddingHorizontal: 20, paddingBottom: 28, borderBottomLeftRadius: 34, borderBottomRightRadius: 34 }}>
        <T w="extrabold" size={28} color="#fff">Team</T>
        <T size={14} color="rgba(255,255,255,0.75)" style={{ marginTop: 2 }}>On-time stages this month</T>

        <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 14, marginTop: 26 }}>
          {podium.map((p, i) => {
            const first = i === 1;
            const place = first ? 1 : i === 0 ? 2 : 3;
            return (
              <Rise key={p.id} i={i} style={{ alignItems: 'center', width: 96 }}>
                {first && <T size={26} style={{ marginBottom: 2 }}>👑</T>}
                <Avatar id={p.id} size={first ? 72 : 56} ring={first ? '#FFB47D' : 'rgba(255,255,255,0.6)'} />
                <T w="bold" size={13} color="#fff" style={{ marginTop: 8 }} numberOfLines={1}>{p.name.split(' ')[0]}</T>
                <T w="semibold" size={11} color="rgba(255,255,255,0.7)">{p.role}</T>
                <View style={{
                  marginTop: 10, width: '100%', height: first ? 86 : place === 2 ? 64 : 48, borderTopLeftRadius: 16, borderTopRightRadius: 16,
                  backgroundColor: first ? 'rgba(255,255,255,0.24)' : 'rgba(255,255,255,0.13)', alignItems: 'center', paddingTop: 10,
                }}>
                  <T w="extrabold" size={first ? 24 : 19} color="#fff">{p.onTime}%</T>
                  <T w="bold" size={11} color="rgba(255,255,255,0.7)">#{place}</T>
                </View>
              </Rise>
            );
          })}
        </View>
      </LinearGradient>

      <View style={{ paddingHorizontal: 20 }}>
        <Rise i={2}>
          <View style={{ marginTop: 18, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.saffronSoft, borderRadius: radius.lg, padding: 14, borderWidth: 1, borderColor: '#FFE0C7' }}>
            <T size={28}>🏆</T>
            <View style={{ flex: 1 }}>
              <T w="extrabold" size={15}>{champ.name.split(' ')[0]} is floor champion this week</T>
              <T size={12} color={colors.textMid}>{champ.onTime}% stages on time · {champ.streak}-day update streak</T>
            </View>
          </View>
        </Rise>

        <T w="extrabold" size={18} style={{ marginTop: 26, marginBottom: 12 }}>Everyone</T>
        <View style={{ gap: 12 }}>
          {ranked.map((p, i) => {
            const w = workingOn(p.id);
            const barColor = p.onTime >= 90 ? colors.green : p.onTime >= 80 ? colors.amber : colors.red;
            return (
              <Rise key={p.id} i={i + 3}>
                <View style={{ backgroundColor: colors.card, borderRadius: radius.lg, padding: 14, ...shadow.card }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <T w="extrabold" size={14} color={colors.textSoft} style={{ width: 18 }}>{i + 1}</T>
                    <Avatar id={p.id} size={42} />
                    <View style={{ flex: 1 }}>
                      <T w="bold" size={15}>{p.name}</T>
                      <T size={12} color={colors.textMid}>{p.role} · {p.updatesWeek} updates this week</T>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                        <Ionicons name="flame" size={15} color={p.streak >= 7 ? colors.saffron : colors.textSoft} />
                        <T w="extrabold" size={14} color={p.streak >= 7 ? colors.saffron : colors.textSoft}>{p.streak}</T>
                      </View>
                      <T size={10} color={colors.textSoft}>day streak</T>
                    </View>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12, marginLeft: 30 }}>
                    <View style={{ flex: 1, height: 7, borderRadius: 7, backgroundColor: colors.line, overflow: 'hidden' }}>
                      <View style={{ width: `${p.onTime}%`, height: '100%', borderRadius: 7, backgroundColor: barColor }} />
                    </View>
                    <T w="bold" size={12} color={barColor}>{p.onTime}% on time</T>
                  </View>
                  {w.length > 0 && (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10, marginLeft: 30 }}>
                      {w.map(({ job, stage }) => (
                        <View key={job.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: stage.status === 'stuck' ? colors.redSoft : colors.bg, borderRadius: 99, paddingHorizontal: 9, paddingVertical: 4 }}>
                          <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: stage.status === 'stuck' ? colors.red : colors.saffron }} />
                          <T w="semibold" size={11} color={stage.status === 'stuck' ? colors.red : colors.textMid}>{job.code} {stage.name}</T>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              </Rise>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}
