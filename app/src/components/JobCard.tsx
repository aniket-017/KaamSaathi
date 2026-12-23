import React from 'react';
import { Image, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Job } from '../data/types';
import { colors, healthMeta, radius, shadow } from '../theme';
import { ago, currentStage, daysLeft, healthOf } from '../store/AppStore';
import { personById, reasons } from '../data/seed';
import { Avatar, StageBar, StatusPill, T, Tap } from './ui';
import { img } from '../assets';

export function JobCard({ job }: { job: Job }) {
  const h = healthOf(job);
  const cur = currentStage(job);
  const dl = daysLeft(job);
  const done = job.stages.filter((s) => s.status === 'done').length;
  return (
    <Tap onPress={() => router.push(`/job/${job.id}`)} style={{ backgroundColor: colors.card, borderRadius: radius.lg, padding: 16, ...shadow.card }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <View style={{ flex: 1, paddingRight: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <T w="bold" size={11} color={colors.textSoft}>{job.code}</T>
            {job.starred && <Ionicons name="star" size={11} color={colors.saffron} />}
          </View>
          <T w="extrabold" size={16} numberOfLines={1}>{job.title}</T>
          <T size={13} color={colors.textMid} numberOfLines={1} style={{ marginTop: 2 }}>
            {job.client.company} · {job.qty}
          </T>
        </View>
        <StatusPill health={h} small />
      </View>

      <View style={{ marginTop: 14, marginBottom: 12 }}>
        <StageBar stages={job.stages} />
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        {cur ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 }}>
            <Avatar id={cur.owner} size={26} />
            <View style={{ flex: 1 }}>
              <T w="bold" size={13} numberOfLines={1}>
                {cur.name} <T size={13} color={colors.textSoft}>· {personById(cur.owner).name.split(' ')[0]}</T>
              </T>
            </View>
          </View>
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Ionicons name="checkmark-done-circle" size={18} color={colors.violet} />
            <T w="bold" size={13} color={colors.violet}>Delivered {ago(job.dueAt)}</T>
          </View>
        )}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <T w="semibold" size={12} color={colors.textSoft}>{done}/{job.stages.length}</T>
          {cur && (
            <T w="bold" size={12} color={dl < 0 ? colors.red : dl <= 2 ? colors.amber : colors.textMid}>
              {dl < 0 ? `${-dl}d late` : dl === 0 ? 'Due today' : `${dl}d left`}
            </T>
          )}
        </View>
      </View>

      {cur?.blocker && (
        <View style={{ marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.redSoft, borderRadius: radius.md, padding: 10 }}>
          {cur.blocker.photo ? (
            <Image source={img(cur.blocker.photo)} style={{ width: 36, height: 36, borderRadius: 9 }} />
          ) : (
            <Ionicons name={reasons[cur.blocker.reason].icon as any} size={20} color={colors.red} />
          )}
          <View style={{ flex: 1 }}>
            <T w="bold" size={12} color={colors.red}>{reasons[cur.blocker.reason].label} · {ago(cur.blocker.since).replace(' ago', '')}</T>
            <T size={12} color={colors.textMid} numberOfLines={1}>{cur.blocker.note}</T>
          </View>
        </View>
      )}
      {!cur?.blocker && h === 'risk' && (
        <View style={{ marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: healthMeta.risk.soft, borderRadius: radius.md, padding: 10 }}>
          <Ionicons name="time-outline" size={16} color={colors.amber} />
          <T w="semibold" size={12} color="#B7791F">{cur?.name} is past its planned time</T>
        </View>
      )}
    </Tap>
  );
}
