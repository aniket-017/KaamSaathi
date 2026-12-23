import { BlockerReason, FeedEvent, Job, Person, Stage } from './types';

export const DAY = 24 * 60 * 60 * 1000;
export const HOUR = 60 * 60 * 1000;
const now = Date.now();

export const company = {
  name: 'Shree Ganesh Fabricators',
  place: 'Bhosari MIDC, Pune',
  owner: 'Rajesh',
};

export const people: Person[] = [
  { id: 'sanjay', name: 'Sanjay Jadhav', role: 'Supervisor', color: '#5B4BFF', streak: 21, onTime: 94, updatesWeek: 38 },
  { id: 'imran', name: 'Imran Shaikh', role: 'Cutting', color: '#FF8A3D', streak: 14, onTime: 91, updatesWeek: 26 },
  { id: 'vikas', name: 'Vikas More', role: 'Welding', color: '#12B76A', streak: 9, onTime: 86, updatesWeek: 22 },
  { id: 'suresh', name: 'Suresh Kale', role: 'Machining', color: '#2E90FA', streak: 3, onTime: 72, updatesWeek: 11 },
  { id: 'anil', name: 'Anil Pawar', role: 'Painting', color: '#E04F9C', streak: 6, onTime: 78, updatesWeek: 15 },
  { id: 'meena', name: 'Meena Kulkarni', role: 'Quality', color: '#0BA5A4', streak: 17, onTime: 97, updatesWeek: 29 },
  { id: 'ravi', name: 'Ravi Gaikwad', role: 'Store & Dispatch', color: '#8F6A3D', streak: 11, onTime: 89, updatesWeek: 19 },
];

export const personById = (id: string) => people.find((p) => p.id === id) ?? people[0];

export const reasons: Record<BlockerReason, { label: string; hi: string; icon: string }> = {
  material: { label: 'Waiting for material', hi: 'Maal nahi aaya', icon: 'cube-outline' },
  machine: { label: 'Machine down', hi: 'Machine band', icon: 'construct-outline' },
  drawing: { label: 'Drawing unclear', hi: 'Drawing clear nahi', icon: 'document-text-outline' },
  client: { label: 'Waiting for client', hi: 'Client ka jawab', icon: 'person-outline' },
  labour: { label: 'Labour short', hi: 'Aadmi kam', icon: 'people-outline' },
  power: { label: 'Power cut', hi: 'Light gayi', icon: 'flash-off-outline' },
  other: { label: 'Other issue', hi: 'Kuch aur', icon: 'ellipsis-horizontal' },
};

type Tpl = { name: string; icon: string; owner: string; days: number; photo?: string; doneNote: string };

export const fabricationTemplate: Tpl[] = [
  { name: 'Drawing approval', icon: 'document-text-outline', owner: 'sanjay', days: 1, doneNote: 'Client approved drawing Rev B' },
  { name: 'Material receipt', icon: 'cube-outline', owner: 'ravi', days: 2, photo: 'material', doneNote: 'All plates and channels received, checked against PO' },
  { name: 'Cutting', icon: 'cut-outline', owner: 'imran', days: 2, photo: 'cutting', doneNote: 'All parts cut as per cutting list' },
  { name: 'Welding', icon: 'flame-outline', owner: 'vikas', days: 3, photo: 'welding', doneNote: 'Full frame welded, grinding done' },
  { name: 'Machining', icon: 'cog-outline', owner: 'suresh', days: 2, photo: 'machining', doneNote: 'Flanges faced and drilled' },
  { name: 'Painting', icon: 'color-palette-outline', owner: 'anil', days: 2, photo: 'painting', doneNote: 'Primer plus 2 coats RAL 5015 blue' },
  { name: 'Quality check', icon: 'shield-checkmark-outline', owner: 'meena', days: 1, photo: 'qc', doneNote: 'Dimensions OK, DFT 120 microns' },
  { name: 'Dispatch', icon: 'car-outline', owner: 'ravi', days: 1, photo: 'dispatch', doneNote: 'Loaded on truck MH-14, invoice handed over' },
];

type JobSpec = {
  id: string;
  title: string;
  qty?: string;
  client: Job['client'];
  value: number;
  current: number; // index of current stage (8 = all done)
  daysIntoCurrent: number;
  stuck?: { reason: BlockerReason; days: number; note: string; photo?: string };
  handoverPending?: boolean;
  slackDays: number; // job due date slack after planned finish (negative = already tight)
  starred?: boolean;
};

function buildJob(s: JobSpec): Job {
  const stages: Stage[] = [];
  const currentStart = now - s.daysIntoCurrent * DAY;

  // Walk backwards for finished stages
  let cursorEnd = currentStart;
  const done: Stage[] = [];
  for (let i = Math.min(s.current, fabricationTemplate.length) - 1; i >= 0; i--) {
    const t = fabricationTemplate[i];
    const took = t.days * DAY * (0.75 + ((i * 37) % 10) / 20); // gentle jitter
    const start = cursorEnd - took;
    done.unshift({
      id: `${s.id}-s${i}`,
      name: t.name,
      icon: t.icon,
      owner: t.owner,
      plannedDays: t.days,
      status: 'done',
      startAt: start,
      dueAt: start + t.days * DAY,
      doneAt: cursorEnd - 2 * HOUR,
      handover: 'accepted',
      proof: {
        photo: t.photo,
        note: t.doneNote,
        at: cursorEnd - 2 * HOUR,
        by: t.owner,
        place: 'Shed 2, Bhosari',
        verified: true,
      },
    });
    cursorEnd = start;
  }
  stages.push(...done);

  let cursor = currentStart;
  for (let i = s.current; i < fabricationTemplate.length; i++) {
    const t = fabricationTemplate[i];
    const isCurrent = i === s.current;
    const st: Stage = {
      id: `${s.id}-s${i}`,
      name: t.name,
      icon: t.icon,
      owner: t.owner,
      plannedDays: t.days,
      status: isCurrent ? (s.stuck ? 'stuck' : 'active') : 'pending',
      startAt: cursor,
      dueAt: cursor + t.days * DAY,
    };
    if (isCurrent && s.handoverPending) st.handover = 'pending';
    if (isCurrent && s.stuck) {
      st.blocker = {
        reason: s.stuck.reason,
        since: now - s.stuck.days * DAY,
        note: s.stuck.note,
        photo: s.stuck.photo,
      };
    }
    stages.push(st);
    cursor = isCurrent ? Math.max(st.dueAt, now + 0.5 * DAY) : st.dueAt;
  }

  const plannedEnd = stages[stages.length - 1].dueAt;
  const createdAt = stages[0].startAt;
  return {
    id: s.id,
    code: `KS-${s.id}`,
    title: s.title,
    qty: s.qty,
    client: s.client,
    value: s.value,
    createdAt,
    dueAt: s.current >= fabricationTemplate.length ? stages[stages.length - 1].doneAt! : plannedEnd + s.slackDays * DAY,
    stages,
    starred: s.starred,
  };
}

const specs: JobSpec[] = [
  {
    id: '1045', title: 'Conveyor skid frame', qty: '2 nos',
    client: { name: 'Amit Deshpande', company: 'Mahindra Vehicle Mfg.', city: 'Chakan' },
    value: 485000, current: 4, daysIntoCurrent: 2.2, slackDays: -1, starred: true,
    stuck: { reason: 'machine', days: 2, note: 'Radial drill spindle jammed. Mechanic called, part coming from Kolhapur.', photo: 'breakdown' },
  },
  {
    id: '1051', title: 'Hopper assembly', qty: '1 set',
    client: { name: 'Priya Nair', company: 'Bharat Forge', city: 'Mundhwa' },
    value: 312000, current: 1, daysIntoCurrent: 3.1, slackDays: 0,
    stuck: { reason: 'material', days: 3, note: '10 mm plates not delivered by Steel Mart. Promised tomorrow, 11 am.' },
  },
  {
    id: '1048', title: 'Pipe rack 40 m', qty: '6 modules',
    client: { name: 'Kiran Joshi', company: 'Thermax', city: 'Chinchwad' },
    value: 920000, current: 5, daysIntoCurrent: 3.2, slackDays: -0.5, starred: true,
  },
  {
    id: '1052', title: 'Machine base plates', qty: '12 nos',
    client: { name: 'Neha Kulkarni', company: 'Kirloskar Pneumatic', city: 'Hadapsar' },
    value: 168000, current: 2, daysIntoCurrent: 0.6, slackDays: 3,
  },
  {
    id: '1039', title: 'Storage tank supports', qty: '4 nos',
    client: { name: 'Rohit Mehta', company: 'Praj Industries', city: 'Hinjewadi' },
    value: 276000, current: 6, daysIntoCurrent: 0.3, slackDays: 2,
  },
  {
    id: '1050', title: 'Gear housing fixture', qty: '1 no',
    client: { name: 'Sameer Khan', company: 'Cummins India', city: 'Kothrud' },
    value: 142000, current: 3, daysIntoCurrent: 0.2, slackDays: 2, handoverPending: true,
  },
  {
    id: '1054', title: 'Platform with ladder', qty: '1 set',
    client: { name: 'Anjali Rao', company: 'Alfa Laval', city: 'Dapodi' },
    value: 238000, current: 0, daysIntoCurrent: 0.4, slackDays: 4,
  },
  {
    id: '1036', title: 'Trolley frames', qty: '20 nos',
    client: { name: 'Vivek Shinde', company: 'Tata AutoComp', city: 'Bhosari' },
    value: 356000, current: 8, daysIntoCurrent: 0.8, slackDays: 0,
  },
];

export const seedJobs: Job[] = specs.map(buildJob);

export function seedFeed(jobs: Job[]): FeedEvent[] {
  const ev: FeedEvent[] = [];
  for (const j of jobs) {
    for (const s of j.stages) {
      if (s.status === 'done' && s.proof) {
        ev.push({ id: `e-${s.id}-d`, at: s.proof.at, jobId: j.id, stageId: s.id, by: s.owner, kind: 'done', text: s.proof.note, photo: s.proof.photo });
      }
      if (s.blocker) {
        ev.push({ id: `e-${s.id}-b`, at: s.blocker.since, jobId: j.id, stageId: s.id, by: s.owner, kind: 'stuck', text: s.blocker.note, photo: s.blocker.photo });
      }
      if (s.status === 'active' && s.handover !== 'pending') {
        ev.push({ id: `e-${s.id}-a`, at: s.startAt + HOUR, jobId: j.id, stageId: s.id, by: s.owner, kind: 'started', text: `Started ${s.name.toLowerCase()}` });
      }
    }
  }
  return ev.sort((a, b) => b.at - a.at).filter((e) => e.at > now - 9 * DAY);
}
