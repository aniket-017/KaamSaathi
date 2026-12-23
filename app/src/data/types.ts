export type StageStatus = 'done' | 'active' | 'stuck' | 'pending';

export type BlockerReason =
  | 'material'
  | 'machine'
  | 'drawing'
  | 'client'
  | 'labour'
  | 'power'
  | 'other';

export type Proof = {
  photo?: string; // key into photo map
  note: string;
  at: number;
  by: string; // person id
  place?: string;
  verified?: boolean; // AI / handover verified
};

export type Stage = {
  id: string;
  name: string;
  icon: string; // Ionicons name
  owner: string; // person id
  plannedDays: number;
  status: StageStatus;
  startAt: number;
  dueAt: number;
  doneAt?: number;
  proof?: Proof;
  handover?: 'pending' | 'accepted' | 'rejected';
  blocker?: { reason: BlockerReason; since: number; note: string; photo?: string };
};

export type Job = {
  id: string;
  code: string;
  title: string;
  qty?: string;
  client: { name: string; company: string; city: string };
  value: number; // INR
  createdAt: number;
  dueAt: number;
  stages: Stage[];
  starred?: boolean;
};

export type Person = {
  id: string;
  name: string;
  role: string;
  color: string;
  streak: number;
  onTime: number; // percent
  updatesWeek: number;
};

export type FeedEvent = {
  id: string;
  at: number;
  jobId: string;
  stageId: string;
  by: string;
  kind: 'done' | 'progress' | 'stuck' | 'accepted' | 'rejected' | 'resolved' | 'started';
  text: string;
  photo?: string;
};
