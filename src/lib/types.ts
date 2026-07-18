export type AlertSource = "webhook" | "email" | "poller";

export type Severity = "sev1" | "sev2" | "sev3" | "sev4";

export type IncidentState =
  | "open"
  | "acknowledged"
  | "investigating"
  | "mitigating"
  | "resolved"
  | "reviewed";

export type Role = "admin" | "responder" | "viewer";

export type NotificationChannel = "email" | "sms" | "webhook";

export interface User {
  id: string;
  name: string;
  role: Role;
  email: string;
  phone: string;
  serviceIds: string[];
}

export interface Service {
  id: string;
  name: string;
  tier: 0 | 1 | 2 | 3;
  dependencies: string[];
  owners: string[];
}

export interface Alert {
  id: string;
  source: AlertSource;
  externalId: string;
  idempotencyKey: string;
  serviceId: string;
  message: string;
  fingerprint: string;
  severity: Severity;
  metadata: Record<string, string>;
  createdAt: string;
  linkedIncidentId: string | null;
}

export interface EscalationStep {
  id: string;
  kind: "oncall" | "user";
  userId?: string;
  timeoutMinutes: number;
  notifyChannels: NotificationChannel[];
}

export interface EscalationPolicy {
  id: string;
  serviceId: string;
  name: string;
  steps: EscalationStep[];
}

export interface OnCallShift {
  id: string;
  serviceId: string;
  userId: string;
  startAt: string;
  endAt: string;
}

export interface IncidentEscalation {
  policyId: string | null;
  currentStep: number;
  nextEscalationAt: string | null;
  version: number;
  ackedAt: string | null;
}

export interface Incident {
  id: string;
  title: string;
  description: string;
  state: IncidentState;
  severity: Severity;
  confidential: boolean;
  serviceIds: string[];
  alertIds: string[];
  correlationFingerprints: string[];
  parentIncidentId: string | null;
  childIncidentIds: string[];
  assigneeUserId: string | null;
  escalation: IncidentEscalation;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  reviewedAt: string | null;
}

export interface TimelineEvent {
  id: string;
  incidentId: string;
  timestamp: string;
  actorUserId: string | null;
  type:
    | "incident_created"
    | "state_changed"
    | "alert_linked"
    | "escalated"
    | "runbook_executed"
    | "postmortem_added"
    | "notification_queued"
    | "note";
  message: string;
  metadata: Record<string, string>;
}

export interface RunbookAction {
  id: string;
  name: string;
  description: string;
  hookType: "webhook" | "script" | "manual";
  target: string;
  timeoutSeconds: number;
}

export interface Runbook {
  id: string;
  serviceId: string;
  title: string;
  actions: RunbookAction[];
}

export interface NotificationEvent {
  id: string;
  incidentId: string;
  channel: NotificationChannel;
  recipient: string;
  provider: "placeholder";
  status: "queued" | "suppressed";
  idempotencyKey: string;
  createdAt: string;
}

export interface ActionExecution {
  idempotencyKey: string;
  type:
    | "alert_ingest"
    | "escalation"
    | "runbook_action"
    | "notification"
    | "manual_hook";
  incidentId: string | null;
  createdAt: string;
}

export interface Postmortem {
  id: string;
  incidentId: string;
  summary: string;
  rootCause: string;
  actionItems: string[];
  authorUserId: string;
  createdAt: string;
}

export interface EvidenceLogEntry {
  id: string;
  timestamp: string;
  actorUserId: string | null;
  action: string;
  entityType:
    | "alert"
    | "incident"
    | "notification"
    | "runbook"
    | "postmortem"
    | "escalation";
  entityId: string;
  details: Record<string, string>;
  previousHash: string | null;
  hash: string;
}

export interface StoreData {
  users: User[];
  services: Service[];
  alerts: Alert[];
  incidents: Incident[];
  timelineEvents: TimelineEvent[];
  runbooks: Runbook[];
  escalationPolicies: EscalationPolicy[];
  onCallShifts: OnCallShift[];
  notifications: NotificationEvent[];
  actionExecutions: ActionExecution[];
  postmortems: Postmortem[];
  evidenceHeadHash: string | null;
}

export interface BlastRadiusView {
  upstream: Service[];
  downstream: Service[];
  impacted: Service[];
}

export interface IncidentDetailView {
  incident: Incident;
  timeline: TimelineEvent[];
  alerts: Alert[];
  runbooks: Runbook[];
  blastRadius: BlastRadiusView;
  postmortem: Postmortem | null;
  parentIncident: Incident | null;
  childIncidents: Incident[];
}

export interface DashboardMetrics {
  activeIncidentCount: number;
  mttrMinutes: number;
  averageAckMinutes: number;
}

export interface DashboardSnapshot {
  generatedAt: string;
  actor: User;
  incidents: Incident[];
  metrics: DashboardMetrics;
  services: Service[];
  users: User[];
}

