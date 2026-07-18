import {
  EscalationPolicy,
  Incident,
  OnCallShift,
  Runbook,
  Service,
  StoreData,
  User,
} from "@/lib/types";

function minutesFromNow(delta: number): string {
  return new Date(Date.now() + delta * 60_000).toISOString();
}

const users: User[] = [
  {
    id: "u-admin",
    name: "Riley Ops",
    role: "admin",
    email: "riley@ops.local",
    phone: "+15550000001",
    serviceIds: ["svc-api", "svc-worker", "svc-db", "svc-auth"],
  },
  {
    id: "u-alice",
    name: "Alice Chen",
    role: "responder",
    email: "alice@ops.local",
    phone: "+15550000002",
    serviceIds: ["svc-api", "svc-auth"],
  },
  {
    id: "u-bob",
    name: "Bob Kumar",
    role: "responder",
    email: "bob@ops.local",
    phone: "+15550000003",
    serviceIds: ["svc-db", "svc-worker"],
  },
  {
    id: "u-carol",
    name: "Carol Diaz",
    role: "responder",
    email: "carol@ops.local",
    phone: "+15550000004",
    serviceIds: ["svc-cache", "svc-worker"],
  },
  {
    id: "u-viewer",
    name: "Nina PM",
    role: "viewer",
    email: "nina@ops.local",
    phone: "+15550000005",
    serviceIds: [],
  },
];

const services: Service[] = [
  {
    id: "svc-api",
    name: "Public API",
    tier: 1,
    dependencies: ["svc-auth", "svc-db", "svc-cache"],
    owners: ["u-alice", "u-admin"],
  },
  {
    id: "svc-auth",
    name: "Auth Service",
    tier: 1,
    dependencies: ["svc-db", "svc-cache"],
    owners: ["u-alice", "u-admin"],
  },
  {
    id: "svc-worker",
    name: "Worker Queue",
    tier: 2,
    dependencies: ["svc-db", "svc-cache"],
    owners: ["u-bob", "u-carol"],
  },
  {
    id: "svc-db",
    name: "Primary Database",
    tier: 0,
    dependencies: [],
    owners: ["u-bob", "u-admin"],
  },
  {
    id: "svc-cache",
    name: "Redis Cache",
    tier: 0,
    dependencies: [],
    owners: ["u-carol", "u-admin"],
  },
];

const runbooks: Runbook[] = [
  {
    id: "rb-api",
    serviceId: "svc-api",
    title: "API Latency Runbook",
    actions: [
      {
        id: "rb-api-throttle",
        name: "Enable traffic shedder",
        description: "Call emergency edge rule to drop low-priority traffic.",
        hookType: "webhook",
        target: "https://placeholder.local/hooks/traffic-shedder",
        timeoutSeconds: 10,
      },
      {
        id: "rb-api-roll",
        name: "Rollback last deploy",
        description: "Run deployment rollback script for API.",
        hookType: "script",
        target: "scripts/rollback-api.sh",
        timeoutSeconds: 60,
      },
    ],
  },
  {
    id: "rb-db",
    serviceId: "svc-db",
    title: "Database Saturation Runbook",
    actions: [
      {
        id: "rb-db-readonly",
        name: "Enable read-only mode",
        description: "Turn writes off to protect data while triaging.",
        hookType: "manual",
        target: "DB admin console procedure",
        timeoutSeconds: 120,
      },
      {
        id: "rb-db-kill",
        name: "Kill long queries",
        description: "Terminate queries above critical threshold.",
        hookType: "script",
        target: "scripts/kill-long-queries.sh",
        timeoutSeconds: 45,
      },
    ],
  },
  {
    id: "rb-auth",
    serviceId: "svc-auth",
    title: "Auth Outage Runbook",
    actions: [
      {
        id: "rb-auth-bypass",
        name: "Enable degraded auth mode",
        description: "Switch to token cache fallback temporarily.",
        hookType: "webhook",
        target: "https://placeholder.local/hooks/degraded-auth",
        timeoutSeconds: 20,
      },
    ],
  },
];

const escalationPolicies: EscalationPolicy[] = [
  {
    id: "ep-api",
    serviceId: "svc-api",
    name: "API Escalation Policy",
    steps: [
      {
        id: "ep-api-1",
        kind: "oncall",
        timeoutMinutes: 8,
        notifyChannels: ["sms", "email"],
      },
      {
        id: "ep-api-2",
        kind: "user",
        userId: "u-admin",
        timeoutMinutes: 10,
        notifyChannels: ["sms", "email", "webhook"],
      },
    ],
  },
  {
    id: "ep-db",
    serviceId: "svc-db",
    name: "DB Escalation Policy",
    steps: [
      {
        id: "ep-db-1",
        kind: "oncall",
        timeoutMinutes: 5,
        notifyChannels: ["sms", "email"],
      },
      {
        id: "ep-db-2",
        kind: "user",
        userId: "u-admin",
        timeoutMinutes: 10,
        notifyChannels: ["sms", "webhook"],
      },
    ],
  },
  {
    id: "ep-auth",
    serviceId: "svc-auth",
    name: "Auth Escalation Policy",
    steps: [
      {
        id: "ep-auth-1",
        kind: "oncall",
        timeoutMinutes: 10,
        notifyChannels: ["sms", "email"],
      },
      {
        id: "ep-auth-2",
        kind: "user",
        userId: "u-admin",
        timeoutMinutes: 10,
        notifyChannels: ["sms", "email", "webhook"],
      },
    ],
  },
];

const onCallShifts: OnCallShift[] = [
  {
    id: "shift-api-current",
    serviceId: "svc-api",
    userId: "u-alice",
    startAt: minutesFromNow(-180),
    endAt: minutesFromNow(180),
  },
  {
    id: "shift-db-current",
    serviceId: "svc-db",
    userId: "u-bob",
    startAt: minutesFromNow(-180),
    endAt: minutesFromNow(180),
  },
  {
    id: "shift-cache-current",
    serviceId: "svc-cache",
    userId: "u-carol",
    startAt: minutesFromNow(-180),
    endAt: minutesFromNow(180),
  },
  {
    id: "shift-auth-current",
    serviceId: "svc-auth",
    userId: "u-alice",
    startAt: minutesFromNow(-180),
    endAt: minutesFromNow(180),
  },
  {
    id: "shift-worker-current",
    serviceId: "svc-worker",
    userId: "u-carol",
    startAt: minutesFromNow(-180),
    endAt: minutesFromNow(180),
  },
];

const seededIncident: Incident = {
  id: "inc-seed-1",
  title: "Public API elevated p95 latency",
  description:
    "Recurring API latency alert grouped from webhook + poller ingestion.",
  state: "investigating",
  severity: "sev2",
  confidential: false,
  serviceIds: ["svc-api", "svc-auth"],
  alertIds: ["al-seed-1"],
  correlationFingerprints: ["svc-api:latency:elevated"],
  parentIncidentId: null,
  childIncidentIds: [],
  assigneeUserId: "u-alice",
  escalation: {
    policyId: "ep-api",
    currentStep: 0,
    nextEscalationAt: minutesFromNow(8),
    version: 1,
    ackedAt: minutesFromNow(-18),
  },
  createdAt: minutesFromNow(-35),
  updatedAt: minutesFromNow(-8),
  resolvedAt: null,
  reviewedAt: null,
};

export function createSeedStore(): StoreData {
  return {
    users,
    services,
    alerts: [
      {
        id: "al-seed-1",
        source: "webhook",
        externalId: "seed-webhook-1",
        idempotencyKey: "seed-webhook-1",
        serviceId: "svc-api",
        message: "p95 latency above 2.5s for 10m",
        fingerprint: "svc-api:latency:elevated",
        severity: "sev2",
        metadata: { monitor: "api-latency", region: "us-west" },
        createdAt: minutesFromNow(-35),
        linkedIncidentId: "inc-seed-1",
      },
    ],
    incidents: [seededIncident],
    timelineEvents: [
      {
        id: "tl-seed-1",
        incidentId: "inc-seed-1",
        timestamp: minutesFromNow(-35),
        actorUserId: null,
        type: "incident_created",
        message: "Incident created from webhook alert ingestion.",
        metadata: { source: "webhook" },
      },
      {
        id: "tl-seed-2",
        incidentId: "inc-seed-1",
        timestamp: minutesFromNow(-18),
        actorUserId: "u-alice",
        type: "state_changed",
        message: "State changed from open to acknowledged.",
        metadata: { from: "open", to: "acknowledged" },
      },
      {
        id: "tl-seed-3",
        incidentId: "inc-seed-1",
        timestamp: minutesFromNow(-12),
        actorUserId: "u-alice",
        type: "state_changed",
        message: "State changed from acknowledged to investigating.",
        metadata: { from: "acknowledged", to: "investigating" },
      },
    ],
    runbooks,
    escalationPolicies,
    onCallShifts,
    notifications: [],
    actionExecutions: [],
    postmortems: [],
    evidenceHeadHash: null,
  };
}

