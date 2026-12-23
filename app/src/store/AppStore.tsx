import React, { createContext, useContext, useMemo, useReducer } from 'react';
import { BlockerReason, FeedEvent, Job, Stage } from '../data/types';
import { DAY, HOUR, seedFeed, seedJobs } from '../data/seed';
import { Health } from '../theme';

// ---------- Derived helpers ----------

export function currentStage(job: Job): Stage | undefined {
  return job.stages.find((s) => s.status === 'active' || s.status === 'stuck');
}

export function progress(job: Job): number {
  const done = job.stages.filter((s) => s.status === 'done').length;
  return done / job.stages.length;
}

export function healthOf(job: Job, now = Date.now()): Health {
  if (job.stages.every((s) => s.status === 'done')) return 'done';
  if (job.stages.some((s) => s.status === 'stuck')) return 'stuck';
  const cur = currentStage(job);
  if (cur && now > cur.dueAt) return 'risk';
  const plannedEnd = job.stages[job.stages.length - 1].dueAt;
  if (plannedEnd > job.dueAt) return 'risk';
  return 'ontrack';
}

export function daysLeft(job: Job, now = Date.now()) {
  return Math.ceil((job.dueAt - now) / DAY);
}

export function ago(t: number, now = Date.now()) {
  const m = Math.max(1, Math.round((now - t) / 60000));
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  return d === 1 ? 'yesterday' : `${d}d ago`;
}

export function shortDate(t: number) {
  const d = new Date(t);
  const m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()];
  return `${d.getDate()} ${m}`;
}

export function inr(v: number) {
  if (v >= 100000) return `₹${(v / 100000).toFixed(v >= 1000000 ? 1 : 2).replace(/\.?0+$/, '')}L`;
  return `₹${Math.round(v / 1000)}k`;
}

// ---------- State ----------

type State = {
  jobs: Job[];
  feed: FeedEvent[];
  onboarded: boolean;
  role: 'owner' | 'supervisor';
  lastWin?: { jobId: string; stageName: string; kind: FeedEvent['kind'] };
};

type Action =
  | { type: 'onboard'; role: State['role'] }
  | { type: 'complete'; jobId: string; stageId: string; note: string; photo?: string; by: string }
  | { type: 'progress'; jobId: string; stageId: string; note: string; photo?: string; by: string }
  | { type: 'stuck'; jobId: string; stageId: string; reason: BlockerReason; note: string; by: string }
  | { type: 'resolve'; jobId: string; stageId: string; by: string }
  | { type: 'handover'; jobId: string; stageId: string; accept: boolean; by: string }
  | { type: 'star'; jobId: string };

let seq = 0;
const eid = () => `n${Date.now()}-${seq++}`;

function mapStage(jobs: Job[], jobId: string, fn: (job: Job) => Job) {
  return jobs.map((j) => (j.id === jobId ? fn(j) : j));
}

function reducer(state: State, a: Action): State {
  const now = Date.now();
  switch (a.type) {
    case 'onboard':
      return { ...state, onboarded: true, role: a.role };

    case 'star':
      return { ...state, jobs: mapStage(state.jobs, a.jobId, (j) => ({ ...j, starred: !j.starred })) };

    case 'complete': {
      let stageName = '';
      const jobs = mapStage(state.jobs, a.jobId, (j) => {
        const idx = j.stages.findIndex((s) => s.id === a.stageId);
        const stages = j.stages.map((s, i) => {
          if (i === idx) {
            stageName = s.name;
            return {
              ...s,
              status: 'done' as const,
              doneAt: now,
              blocker: undefined,
              proof: { photo: a.photo, note: a.note || `${s.name} complete`, at: now, by: a.by, place: 'Shed 2, Bhosari', verified: !!a.photo },
            };
          }
          if (i === idx + 1) {
            return { ...s, status: 'active' as const, startAt: now, dueAt: now + s.plannedDays * DAY, handover: 'pending' as const };
          }
          return s;
        });
        return { ...j, stages };
      });
      const ev: FeedEvent = { id: eid(), at: now, jobId: a.jobId, stageId: a.stageId, by: a.by, kind: 'done', text: a.note || `${stageName} complete`, photo: a.photo };
      return { ...state, jobs, feed: [ev, ...state.feed], lastWin: { jobId: a.jobId, stageName, kind: 'done' } };
    }

    case 'progress': {
      let stageName = '';
      const jobs = mapStage(state.jobs, a.jobId, (j) => ({
        ...j,
        stages: j.stages.map((s) => {
          if (s.id !== a.stageId) return s;
          stageName = s.name;
          return s;
        }),
      }));
      const ev: FeedEvent = { id: eid(), at: now, jobId: a.jobId, stageId: a.stageId, by: a.by, kind: 'progress', text: a.note || `Work going on`, photo: a.photo };
      return { ...state, jobs, feed: [ev, ...state.feed], lastWin: { jobId: a.jobId, stageName, kind: 'progress' } };
    }

    case 'stuck': {
      let stageName = '';
      const jobs = mapStage(state.jobs, a.jobId, (j) => ({
        ...j,
        stages: j.stages.map((s) => {
          if (s.id !== a.stageId) return s;
          stageName = s.name;
          return { ...s, status: 'stuck' as const, blocker: { reason: a.reason, since: now, note: a.note } };
        }),
      }));
      const ev: FeedEvent = { id: eid(), at: now, jobId: a.jobId, stageId: a.stageId, by: a.by, kind: 'stuck', text: a.note };
      return { ...state, jobs, feed: [ev, ...state.feed], lastWin: { jobId: a.jobId, stageName, kind: 'stuck' } };
    }

    case 'resolve': {
      const jobs = mapStage(state.jobs, a.jobId, (j) => ({
        ...j,
        stages: j.stages.map((s) =>
          s.id === a.stageId ? { ...s, status: 'active' as const, blocker: undefined, dueAt: Math.max(s.dueAt, now + s.plannedDays * DAY * 0.5) } : s
        ),
      }));
      const ev: FeedEvent = { id: eid(), at: now, jobId: a.jobId, stageId: a.stageId, by: a.by, kind: 'resolved', text: 'Issue cleared, work restarted' };
      return { ...state, jobs, feed: [ev, ...state.feed] };
    }

    case 'handover': {
      const jobs = mapStage(state.jobs, a.jobId, (j) => {
        const idx = j.stages.findIndex((s) => s.id === a.stageId);
        return {
          ...j,
          stages: j.stages.map((s, i) => {
            if (a.accept && i === idx) return { ...s, handover: 'accepted' as const };
            if (!a.accept && i === idx) return { ...s, status: 'pending' as const, handover: undefined };
            if (!a.accept && i === idx - 1)
              return { ...s, status: 'active' as const, doneAt: undefined, proof: undefined, dueAt: now + DAY };
            return s;
          }),
        };
      });
      const ev: FeedEvent = {
        id: eid(), at: now, jobId: a.jobId, stageId: a.stageId, by: a.by,
        kind: a.accept ? 'accepted' : 'rejected',
        text: a.accept ? 'Material accepted, work can start' : 'Handover rejected, sent back for rework',
      };
      return { ...state, jobs, feed: [ev, ...state.feed] };
    }
  }
}

const initial: State = {
  jobs: seedJobs,
  feed: seedFeed(seedJobs),
  onboarded: false,
  role: 'owner',
};

type Ctx = { state: State; dispatch: React.Dispatch<Action> };
const StoreCtx = createContext<Ctx | null>(null);

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('useStore outside provider');
  return c;
}

export function useJob(id?: string) {
  const { state } = useStore();
  return state.jobs.find((j) => j.id === id);
}

export function useSummary() {
  const { state } = useStore();
  return useMemo(() => {
    const active = state.jobs.filter((j) => healthOf(j) !== 'done');
    const by = { ontrack: 0, risk: 0, stuck: 0, done: 0 } as Record<Health, number>;
    state.jobs.forEach((j) => (by[healthOf(j)] += 1));
    const score = active.length ? Math.round(((by.ontrack + by.risk * 0.5) / active.length) * 100) : 100;
    const todayUpdates = state.feed.filter((e) => Date.now() - e.at < 24 * HOUR).length;
    const atStake = active.filter((j) => healthOf(j) !== 'ontrack').reduce((a, j) => a + j.value, 0);
    return { active, by, score, todayUpdates, atStake };
  }, [state.jobs, state.feed]);
}
