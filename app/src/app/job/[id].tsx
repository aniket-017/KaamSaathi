import React, { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, gradients, healthMeta, radius, shadow } from '../../theme';
import { Avatar, Card, PulseDot, Ring, Rise, StatusPill, T, Tap, tap } from '../../components/ui';
import { ago, currentStage, daysLeft, healthOf, inr, progress, shortDate, useJob, useStore } from '../../store/AppStore';
import { DAY, personById, reasons } from '../../data/seed';
import { Stage } from '../../data/types';
import { img } from '../../assets';

function fmtDays(ms: number) {
  const d = ms / DAY;
  return d < 1 ? `${Math.max(1, Math.round(d * 24))}h` : `${d.toFixed(1).replace('.0', '')}d`;
}

export default function JobDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const job = useJob(id);
  const { dispatch } = useStore();
  const insets = useSafeAreaInsets();
  const [zoom, setZoom] = useState<string | null>(null);
  if (!job) return null;

  const h = healthOf(job);
  const cur = currentStage(job);
  const dl = daysLeft(job);
  const done = job.stages.filter((s) => s.status === 'done').length;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 130 }} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={gradients.night} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingTop: insets.top + 10, paddingHorizontal: 20, paddingBottom: 26, borderBottomLeftRadius: 34, borderBottomRightRadius: 34 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Tap onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} style={iconBtn}>
              <Ionicons name="chevron-back" size={22} color="#fff" />
            </Tap>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Tap onPress={() => dispatch({ type: 'star', jobId: job.id })} style={iconBtn}>
                <Ionicons name={job.starred ? 'star' : 'star-outline'} size={19} color={job.starred ? '#FFB47D' : '#fff'} />
              </Tap>
              <Tap onPress={() => router.push(`/client/${job.id}`)} style={iconBtn}>
                <Ionicons name="share-social-outline" size={19} color="#fff" />
              </Tap>
            </View>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 20 }}>
            <View style={{ flex: 1 }}>
              <T w="bold" size={12} color="rgba(255,255,255,0.55)">{job.code} · {job.qty}</T>
              <T w="extrabold" size={26} color="#fff" style={{ marginTop: 4, lineHeight: 31 }}>{job.title}</T>
              <T size={14} color="rgba(255,255,255,0.7)" style={{ marginTop: 4 }}>{job.client.company}, {job.client.city}</T>
              <View style={{ marginTop: 12, alignSelf: 'flex-start' }}><StatusPill health={h} /></View>
            </View>
            <Ring value={progress(job)} size={96} stroke={10}>
              <T w="extrabold" size={22} color="#fff">{done}/{job.stages.length}</T>
              <T w="semibold" size={10} color="rgba(255,255,255,0.6)">stages</T>
            </Ring>
          </View>

          <View style={{ flexDirection: 'row', marginTop: 20, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: radius.lg, padding: 14 }}>
            {[
              { k: 'Due', v: shortDate(job.dueAt), c: '#fff' },
              { k: h === 'done' ? 'Status' : 'Time left', v: h === 'done' ? 'Delivered' : dl < 0 ? `${-dl}d late` : `${dl} days`, c: dl < 0 && h !== 'done' ? '#FF8A80' : '#fff' },
              { k: 'Order value', v: inr(job.value), c: '#FFB47D' },
            ].map((x, i) => (
              <View key={x.k} style={{ flex: 1, borderLeftWidth: i ? 1 : 0, borderLeftColor: 'rgba(255,255,255,0.12)', paddingLeft: i ? 14 : 0 }}>
                <T size={11} color="rgba(255,255,255,0.55)">{x.k}</T>
                <T w="extrabold" size={16} color={x.c} style={{ marginTop: 2 }}>{x.v}</T>
              </View>
            ))}
          </View>
        </LinearGradient>

        <View style={{ paddingHorizontal: 20 }}>
          {/* Quick actions */}
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
            {[
              { icon: 'link-outline', label: 'Client link', on: () => router.push(`/client/${job.id}`) },
              { icon: 'call-outline', label: cur ? `Call ${personById(cur.owner).name.split(' ')[0]}` : 'Call client', on: () => tap('medium') },
              { icon: 'camera-outline', label: 'Add update', on: () => router.push({ pathname: '/update', params: { job: job.id } }) },
            ].map((a) => (
              <Tap key={a.label} onPress={a.on} style={{ flex: 1, backgroundColor: colors.card, borderRadius: radius.md, paddingVertical: 12, alignItems: 'center', gap: 6, ...shadow.card }}>
                <Ionicons name={a.icon as any} size={20} color={colors.violet} />
                <T w="semibold" size={12} color={colors.text} numberOfLines={1}>{a.label}</T>
              </Tap>
            ))}
          </View>

          {/* Handover */}
          {cur?.handover === 'pending' && (
            <Rise>
              <Card style={{ marginTop: 16, borderWidth: 1.5, borderColor: colors.violetSoft }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Ionicons name="swap-horizontal" size={20} color={colors.violet} />
                  <T w="extrabold" size={15} style={{ flex: 1 }}>Handover to {cur.name}</T>
                  <Avatar id={cur.owner} size={28} />
                </View>
                <T size={13} color={colors.textMid} style={{ marginTop: 8, lineHeight: 19 }}>
                  {job.stages[job.stages.indexOf(cur) - 1]?.name} says it's done. {personById(cur.owner).name.split(' ')[0]} must check the material and accept it before work starts. This is how nobody can mark work “done” when it isn't.
                </T>
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
                  <Tap onPress={() => { tap('warning'); dispatch({ type: 'handover', jobId: job.id, stageId: cur.id, accept: false, by: cur.owner }); }} style={{ flex: 1, borderRadius: radius.md, paddingVertical: 13, alignItems: 'center', backgroundColor: colors.redSoft }}>
                    <T w="bold" color={colors.red}>Reject</T>
                  </Tap>
                  <Tap onPress={() => { tap('success'); dispatch({ type: 'handover', jobId: job.id, stageId: cur.id, accept: true, by: cur.owner }); }} style={{ flex: 2, borderRadius: radius.md, paddingVertical: 13, alignItems: 'center', backgroundColor: colors.violet }}>
                    <T w="bold" color="#fff">Accept material</T>
                  </Tap>
                </View>
              </Card>
            </Rise>
          )}

          {/* Blocker */}
          {cur?.blocker && (
            <Rise>
              <View style={{ marginTop: 16, backgroundColor: colors.card, borderRadius: radius.lg, overflow: 'hidden', ...shadow.card, borderWidth: 1.5, borderColor: '#FDD5D1' }}>
                {cur.blocker.photo && <Image source={img(cur.blocker.photo)} style={{ width: '100%', height: 150 }} />}
                <View style={{ padding: 16 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <PulseDot color={colors.red} live />
                    <T w="extrabold" size={15} color={colors.red}>{reasons[cur.blocker.reason].label}</T>
                    <T w="semibold" size={12} color={colors.textSoft}>· since {ago(cur.blocker.since)}</T>
                  </View>
                  <T size={14} style={{ marginTop: 8, lineHeight: 20 }}>“{cur.blocker.note}”</T>
                  <T size={12} color={colors.textSoft} style={{ marginTop: 6 }}>Reported by {personById(cur.owner).name}</T>
                  <Tap onPress={() => { tap('success'); dispatch({ type: 'resolve', jobId: job.id, stageId: cur.id, by: 'sanjay' }); }} style={{ marginTop: 14, borderRadius: radius.md, overflow: 'hidden' }}>
                    <LinearGradient colors={gradients.green} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingVertical: 13, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
                      <Ionicons name="checkmark-circle" size={18} color="#fff" />
                      <T w="bold" color="#fff">Issue solved, restart work</T>
                    </LinearGradient>
                  </Tap>
                </View>
              </View>
            </Rise>
          )}

          {/* Timeline */}
          <T w="extrabold" size={18} style={{ marginTop: 26, marginBottom: 14 }}>Stage by stage</T>
          {job.stages.map((s, i) => (
            <Rise key={s.id} i={i}>
              <StageRow stage={s} last={i === job.stages.length - 1} onZoom={setZoom} />
            </Rise>
          ))}
        </View>
      </ScrollView>

      <Modal visible={!!zoom} transparent animationType="fade" onRequestClose={() => setZoom(null)}>
        <Pressable onPress={() => setZoom(null)} style={{ flex: 1, backgroundColor: 'rgba(10,8,30,0.94)', justifyContent: 'center', padding: 16 }}>
          {zoom && <Image source={img(zoom)} style={{ width: '100%', aspectRatio: 4 / 3, borderRadius: 18 }} />}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'center', marginTop: 16 }}>
            <Ionicons name="shield-checkmark" size={16} color="#5EEAA0" />
            <T w="semibold" color="#fff">Taken in app · time and location locked</T>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const iconBtn = { width: 42, height: 42, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center' as const, justifyContent: 'center' as const };

function StageRow({ stage: s, last, onZoom }: { stage: Stage; last: boolean; onZoom: (k: string) => void }) {
  const p = personById(s.owner);
  const node =
    s.status === 'done' ? { bg: colors.violet, icon: 'checkmark', c: '#fff' }
    : s.status === 'stuck' ? { bg: colors.red, icon: 'alert', c: '#fff' }
    : s.status === 'active' ? { bg: colors.saffron, icon: s.icon, c: '#fff' }
    : { bg: colors.line, icon: s.icon, c: colors.textSoft };
  const took = s.doneAt ? s.doneAt - s.startAt : 0;
  const late = s.doneAt ? took > s.plannedDays * DAY * 1.05 : Date.now() > s.dueAt && s.status !== 'pending';

  return (
    <View style={{ flexDirection: 'row', gap: 14 }}>
      <View style={{ alignItems: 'center', width: 36 }}>
        <View style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: node.bg, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={node.icon as any} size={18} color={node.c} />
        </View>
        {!last && <View style={{ flex: 1, width: 2.5, borderRadius: 2, marginVertical: 4, backgroundColor: s.status === 'done' ? colors.violet : colors.line }} />}
      </View>
      <View style={{ flex: 1, paddingBottom: 22 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <T w="extrabold" size={15} color={s.status === 'pending' ? colors.textSoft : colors.text}>{s.name}</T>
          {s.status === 'done' && <T w="semibold" size={12} color={late ? colors.amber : colors.green}>{fmtDays(took)} · plan {s.plannedDays}d</T>}
          {s.status === 'active' && <T w="semibold" size={12} color={late ? colors.red : colors.saffron}>{late ? `Overdue ${ago(s.dueAt).replace(' ago', '')}` : `Due ${shortDate(s.dueAt)}`}</T>}
          {s.status === 'pending' && <T size={12} color={colors.textSoft}>Plan {shortDate(s.startAt)}</T>}
          {s.status === 'stuck' && <T w="bold" size={12} color={colors.red}>Stuck</T>}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
          <Avatar id={p.id} size={18} />
          <T size={12} color={colors.textMid}>{p.name}</T>
          {s.handover === 'pending' && (
            <View style={{ backgroundColor: colors.violetSoft, borderRadius: 99, paddingHorizontal: 7, paddingVertical: 2 }}>
              <T w="bold" size={10} color={colors.violet}>awaiting handover</T>
            </View>
          )}
        </View>
        {s.proof && (
          <View style={{ marginTop: 10, backgroundColor: colors.card, borderRadius: radius.md, padding: 10, flexDirection: 'row', gap: 10, ...shadow.card, shadowOpacity: 0.04 }}>
            {s.proof.photo ? (
              <Tap onPress={() => onZoom(s.proof!.photo!)}>
                <Image source={img(s.proof.photo)} style={{ width: 74, height: 60, borderRadius: 10 }} />
              </Tap>
            ) : (
              <View style={{ width: 74, height: 60, borderRadius: 10, backgroundColor: colors.violetSoft, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="document-attach-outline" size={24} color={colors.violet} />
              </View>
            )}
            <View style={{ flex: 1 }}>
              <T size={13} style={{ lineHeight: 18 }} numberOfLines={2}>{s.proof.note}</T>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 }}>
                <Ionicons name={s.proof.verified ? 'shield-checkmark' : 'time-outline'} size={12} color={s.proof.verified ? colors.green : colors.textSoft} />
                <T w="semibold" size={11} color={s.proof.verified ? colors.green : colors.textSoft}>
                  {s.proof.verified ? 'Verified' : 'Logged'} · {ago(s.proof.at)}
                </T>
              </View>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}
