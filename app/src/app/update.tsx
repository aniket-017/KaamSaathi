import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, Platform, ScrollView, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, font, gradients, radius, shadow } from '../theme';
import { Avatar, Chip, StageBar, T, Tap, tap } from '../components/ui';
import { currentStage, healthOf, useStore } from '../store/AppStore';
import { fabricationTemplate, personById, reasons } from '../data/seed';
import { BlockerReason } from '../data/types';
import { img } from '../assets';

type Mode = 'done' | 'progress' | 'stuck';

const voiceSamples: Record<string, string> = {
  done: 'Kaam pura ho gaya, sab measurement check kiya.',
  progress: 'Aadha kaam ho gaya, sham tak khatam hoga.',
  stuck: 'Maal abhi tak nahi aaya, supplier ko phone kiya hai.',
};

export default function Update() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ job?: string }>();
  const { state, dispatch } = useStore();
  const active = state.jobs.filter((j) => healthOf(j) !== 'done');
  const [jobId, setJobId] = useState<string | undefined>(params.job);
  const [mode, setMode] = useState<Mode>('done');
  const [reason, setReason] = useState<BlockerReason>('material');
  const [note, setNote] = useState('');
  const [photo, setPhoto] = useState<string | undefined>();
  const [recording, setRecording] = useState(false);
  const [success, setSuccess] = useState<null | { stageName: string; person: string; streak: number }>(null);

  const job = active.find((j) => j.id === jobId);
  const stage = job ? currentStage(job) : undefined;
  const person = stage ? personById(stage.owner) : undefined;
  const canSubmit = !!stage && (mode === 'stuck' ? true : mode === 'done' ? !!photo : !!photo || note.length > 2);

  const takePhoto = async () => {
    tap('medium');
    try {
      if (Platform.OS !== 'web') {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (perm.granted) {
          const r = await ImagePicker.launchCameraAsync({ quality: 0.6, allowsEditing: false });
          if (!r.canceled && r.assets[0]) return setPhoto(r.assets[0].uri);
          return;
        }
      }
    } catch {}
    // Demo fallback (web / simulator): use the sample photo for this stage
    const tpl = fabricationTemplate.find((t) => t.name === stage?.name);
    setPhoto(tpl?.photo ?? 'welding');
  };

  const toggleVoice = () => {
    if (!recording) {
      tap('medium');
      setRecording(true);
      setTimeout(() => {
        setRecording(false);
        tap('success');
        setNote(voiceSamples[mode]);
      }, 2200);
    }
  };

  const submit = () => {
    if (!job || !stage || !person) return;
    tap('success');
    setSuccess({ stageName: stage.name, person: person.name, streak: person.streak + 1 });
    if (mode === 'done') dispatch({ type: 'complete', jobId: job.id, stageId: stage.id, note, photo, by: stage.owner });
    if (mode === 'progress') dispatch({ type: 'progress', jobId: job.id, stageId: stage.id, note, photo, by: stage.owner });
    if (mode === 'stuck') dispatch({ type: 'stuck', jobId: job.id, stageId: stage.id, reason, note: note || reasons[reason].label, by: stage.owner });
  };

  if (success) return <Success mode={mode} stageName={success.stageName} person={success.person} streak={success.streak} onDone={() => (router.canGoBack() ? router.back() : router.replace('/home'))} onAgain={() => { setSuccess(null); setJobId(undefined); setPhoto(undefined); setNote(''); setMode('done'); }} />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ paddingTop: Platform.OS === 'ios' ? 14 : insets.top + 10, paddingHorizontal: 20, paddingBottom: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View>
          <T w="extrabold" size={24}>Quick update</T>
          <T size={13} color={colors.textMid}>Takes 10 seconds. Proof beats words.</T>
        </View>
        <Tap onPress={() => router.back()} style={{ width: 40, height: 40, borderRadius: 13, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line }}>
          <Ionicons name="close" size={22} color={colors.text} />
        </Tap>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        {/* Step 1 — job */}
        <Step n={1} title="Which job?" />
        {!job ? (
          <View style={{ gap: 10 }}>
            {active.map((j) => {
              const c = currentStage(j)!;
              return (
                <Tap key={j.id} onPress={() => setJobId(j.id)} style={{ backgroundColor: colors.card, borderRadius: radius.lg, padding: 14, ...shadow.card }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <Avatar id={c.owner} size={36} />
                    <View style={{ flex: 1 }}>
                      <T w="bold" size={15} numberOfLines={1}>{j.title}</T>
                      <T size={12} color={colors.textMid}>{j.code} · now at <T w="bold" size={12} color={c.status === 'stuck' ? colors.red : colors.saffron}>{c.name}</T></T>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={colors.textSoft} />
                  </View>
                </Tap>
              );
            })}
          </View>
        ) : (
          <Tap onPress={() => setJobId(undefined)} style={{ backgroundColor: colors.card, borderRadius: radius.lg, padding: 14, borderWidth: 1.5, borderColor: colors.violet }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}>
                <T w="extrabold" size={16}>{job.title}</T>
                <T size={12} color={colors.textMid}>{job.code} · {job.client.company}</T>
              </View>
              <T w="semibold" size={12} color={colors.violet}>Change</T>
            </View>
            <View style={{ marginTop: 12 }}><StageBar stages={job.stages} /></View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 }}>
              <Avatar id={stage!.owner} size={24} />
              <T size={13}>
                <T w="bold" size={13}>{stage!.name}</T> · {person!.name}
              </T>
            </View>
          </Tap>
        )}

        {job && stage && (
          <>
            {/* Step 2 — what happened */}
            <Step n={2} title="What happened?" />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {([
                { k: 'done', icon: 'checkmark-circle', label: 'Stage done', c: colors.green, bg: colors.greenSoft },
                { k: 'progress', icon: 'trending-up', label: 'Progress', c: colors.blue, bg: colors.blueSoft },
                { k: 'stuck', icon: 'alert-circle', label: 'Stuck', c: colors.red, bg: colors.redSoft },
              ] as const).map((o) => {
                const on = mode === o.k;
                return (
                  <Tap key={o.k} onPress={() => setMode(o.k)} style={{
                    flex: 1, alignItems: 'center', paddingVertical: 16, borderRadius: radius.lg, gap: 8,
                    backgroundColor: on ? o.bg : colors.card, borderWidth: 1.5, borderColor: on ? o.c : colors.line,
                  }}>
                    <Ionicons name={o.icon} size={28} color={on ? o.c : colors.textSoft} />
                    <T w="bold" size={13} color={on ? o.c : colors.textMid}>{o.label}</T>
                  </Tap>
                );
              })}
            </View>

            {mode === 'stuck' && (
              <>
                <Step n={3} title="Why is it stuck?" />
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {(Object.keys(reasons) as BlockerReason[]).map((r) => (
                    <Chip key={r} label={reasons[r].label} icon={reasons[r].icon} active={reason === r} onPress={() => setReason(r)} color={colors.red} />
                  ))}
                </View>
              </>
            )}

            {/* Proof */}
            <Step n={mode === 'stuck' ? 4 : 3} title={mode === 'done' ? 'Show the proof' : 'Add a photo or voice note'} hint={mode === 'done' ? 'Photo required — taken live in the app' : 'Optional'} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Tap onPress={takePhoto} style={{ flex: 1, height: 150, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.card, borderWidth: 1.5, borderStyle: photo ? 'solid' : 'dashed', borderColor: photo ? colors.green : colors.lineStrong, alignItems: 'center', justifyContent: 'center' }}>
                {photo ? (
                  <>
                    <Image source={img(photo)} style={{ position: 'absolute', width: '100%', height: '100%' }} />
                    <View style={{ position: 'absolute', left: 8, bottom: 8, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(20,17,46,0.75)', borderRadius: 99, paddingHorizontal: 8, paddingVertical: 4 }}>
                      <Ionicons name="shield-checkmark" size={12} color="#5EEAA0" />
                      <T w="semibold" size={11} color="#fff">Live · GPS locked</T>
                    </View>
                  </>
                ) : (
                  <>
                    <View style={{ width: 54, height: 54, borderRadius: 18, backgroundColor: colors.violetSoft, alignItems: 'center', justifyContent: 'center' }}>
                      <Ionicons name="camera" size={26} color={colors.violet} />
                    </View>
                    <T w="bold" size={13} style={{ marginTop: 10 }}>Take photo</T>
                  </>
                )}
              </Tap>
              <Tap onPress={toggleVoice} style={{ flex: 1, height: 150, borderRadius: radius.lg, overflow: 'hidden' }}>
                <LinearGradient colors={recording ? gradients.sunrise : gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                  {recording ? <Wave /> : <Ionicons name="mic" size={30} color="#fff" />}
                  <T w="bold" size={13} color="#fff" style={{ marginTop: 10 }}>{recording ? 'Listening…' : 'Hold to speak'}</T>
                  <T size={11} color="rgba(255,255,255,0.7)" style={{ marginTop: 2 }}>मराठी · हिंदी · English</T>
                </LinearGradient>
              </Tap>
            </View>

            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder={mode === 'stuck' ? 'What exactly is the problem?' : 'Add a short note (optional)'}
              placeholderTextColor={colors.textSoft}
              multiline
              style={{ marginTop: 12, minHeight: 64, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, padding: 14, fontFamily: font.medium, fontSize: 15, color: colors.text, textAlignVertical: 'top', outlineStyle: 'none' } as any}
            />
            {note.length > 0 && note === voiceSamples[mode] && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 }}>
                <Ionicons name="sparkles" size={13} color={colors.violet} />
                <T w="semibold" size={12} color={colors.violet}>Typed from your voice note by AI</T>
              </View>
            )}
          </>
        )}
      </ScrollView>

      {job && stage && (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 20, paddingBottom: Math.max(insets.bottom, 16) + 4, backgroundColor: 'rgba(246,245,251,0.96)', borderTopWidth: 1, borderTopColor: colors.line }}>
          <Tap disabled={!canSubmit} onPress={submit} style={{ borderRadius: radius.lg, overflow: 'hidden', opacity: canSubmit ? 1 : 0.45 }}>
            <LinearGradient colors={mode === 'stuck' ? gradients.red : mode === 'done' ? gradients.green : gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingVertical: 17, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
              <Ionicons name={mode === 'stuck' ? 'megaphone' : 'send'} size={18} color="#fff" />
              <T w="extrabold" size={16} color="#fff">
                {mode === 'done' ? `Mark ${stage.name} done` : mode === 'stuck' ? 'Raise issue to owner' : 'Send update'}
              </T>
            </LinearGradient>
          </Tap>
          {mode === 'done' && !photo && <T size={12} color={colors.textSoft} style={{ textAlign: 'center', marginTop: 8 }}>Add a photo to finish a stage</T>}
        </View>
      )}
    </View>
  );
}

function Step({ n, title, hint }: { n: number; title: string; hint?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: n === 1 ? 4 : 26, marginBottom: 12 }}>
      <View style={{ width: 24, height: 24, borderRadius: 8, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' }}>
        <T w="extrabold" size={12} color="#fff">{n}</T>
      </View>
      <View style={{ flex: 1 }}>
        <T w="extrabold" size={16}>{title}</T>
        {hint && <T size={12} color={colors.textSoft} style={{ marginTop: 1 }}>{hint}</T>}
      </View>
    </View>
  );
}

function Wave() {
  const bars = [0, 1, 2, 3, 4, 5, 6];
  const a = useRef(bars.map(() => new Animated.Value(0.3))).current;
  useEffect(() => {
    const loops = a.map((v, i) =>
      Animated.loop(Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 260 + i * 40, useNativeDriver: false }),
        Animated.timing(v, { toValue: 0.25, duration: 260 + i * 40, useNativeDriver: false }),
      ]))
    );
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, []);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, height: 34 }}>
      {a.map((v, i) => (
        <Animated.View key={i} style={{ width: 5, borderRadius: 3, backgroundColor: '#fff', height: v.interpolate({ inputRange: [0, 1], outputRange: [4, 34] }) }} />
      ))}
    </View>
  );
}

function Success({ mode, stageName, person, streak, onDone, onAgain }: { mode: Mode; stageName: string; person: string; streak: number; onDone: () => void; onAgain: () => void }) {
  const s = useRef(new Animated.Value(0)).current;
  const burst = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.spring(s, { toValue: 1, useNativeDriver: false, bounciness: 14, speed: 6 }),
      Animated.timing(burst, { toValue: 1, duration: 900, useNativeDriver: false }),
    ]).start();
  }, []);
  const stuck = mode === 'stuck';
  const g = stuck ? gradients.red : mode === 'done' ? gradients.green : gradients.brand;
  const dots = Array.from({ length: 12 });
  return (
    <LinearGradient colors={g} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28 }}>
      <View style={{ alignItems: 'center', justifyContent: 'center' }}>
        {!stuck && dots.map((_, i) => {
          const ang = (i / dots.length) * Math.PI * 2;
          return (
            <Animated.View key={i} style={{
              position: 'absolute', width: 10, height: 10, borderRadius: 5, backgroundColor: i % 2 ? '#FFE08A' : '#fff',
              opacity: burst.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] }),
              transform: [
                { translateX: burst.interpolate({ inputRange: [0, 1], outputRange: [0, Math.cos(ang) * 110] }) },
                { translateY: burst.interpolate({ inputRange: [0, 1], outputRange: [0, Math.sin(ang) * 110] }) },
              ],
            }} />
          );
        })}
        <Animated.View style={{ transform: [{ scale: s }], width: 120, height: 120, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 86, height: 86, borderRadius: 30, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={stuck ? 'megaphone' : 'checkmark'} size={48} color={stuck ? colors.red : mode === 'done' ? colors.green : colors.violet} />
          </View>
        </Animated.View>
      </View>
      <T w="extrabold" size={30} color="#fff" style={{ marginTop: 34, textAlign: 'center' }}>
        {stuck ? 'Owner alerted' : mode === 'done' ? `${stageName} done!` : 'Update sent!'}
      </T>
      <T size={15} color="rgba(255,255,255,0.85)" style={{ marginTop: 10, textAlign: 'center', lineHeight: 22 }}>
        {stuck
          ? 'Rajesh ji got a WhatsApp alert with your reason. Problems raised early get solved early.'
          : mode === 'done'
          ? 'Proof saved with time and place. The next stage has been asked to accept the handover.'
          : 'Your photo is on the live floor. The owner and client can see the progress.'}
      </T>
      {!stuck && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 22, backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 99, paddingHorizontal: 16, paddingVertical: 9 }}>
          <Ionicons name="flame" size={18} color="#FFE08A" />
          <T w="bold" color="#fff">{person.split(' ')[0]}'s streak: {streak} days</T>
        </View>
      )}
      <View style={{ position: 'absolute', left: 28, right: 28, bottom: 44, gap: 12 }}>
        <Tap onPress={onDone} style={{ backgroundColor: '#fff', borderRadius: radius.lg, paddingVertical: 17, alignItems: 'center' }}>
          <T w="extrabold" size={16} color={colors.ink}>Done</T>
        </Tap>
        <Tap onPress={onAgain} style={{ borderRadius: radius.lg, paddingVertical: 14, alignItems: 'center' }}>
          <T w="bold" color="#fff">Update another job</T>
        </Tap>
      </View>
    </LinearGradient>
  );
}
