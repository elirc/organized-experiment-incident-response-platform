import { appendFile, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { createHash, randomUUID } from "node:crypto";
import path from "node:path";

import { createSeedStore } from "@/lib/seed";
import { EvidenceLogEntry, StoreData } from "@/lib/types";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_FILE = path.join(DATA_DIR, "store.json");
const STORE_TMP_FILE = path.join(DATA_DIR, "store.tmp.json");
const EVIDENCE_FILE = path.join(DATA_DIR, "evidence.log");

async function ensureDataFiles(): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  try {
    await readFile(STORE_FILE, "utf8");
  } catch {
    const seed = createSeedStore();
    await writeFile(STORE_FILE, JSON.stringify(seed, null, 2), "utf8");
  }
}

export async function readStore(): Promise<StoreData> {
  await ensureDataFiles();
  const raw = await readFile(STORE_FILE, "utf8");
  return JSON.parse(raw) as StoreData;
}

export async function writeStore(store: StoreData): Promise<void> {
  await ensureDataFiles();
  await writeFile(STORE_TMP_FILE, JSON.stringify(store, null, 2), "utf8");
  await rename(STORE_TMP_FILE, STORE_FILE);
}

function hashEvidencePayload(payload: string): string {
  return createHash("sha256").update(payload).digest("hex");
}

export function buildEvidenceEntry(
  store: StoreData,
  params: Omit<EvidenceLogEntry, "id" | "timestamp" | "previousHash" | "hash">,
): EvidenceLogEntry {
  const timestamp = new Date().toISOString();
  const previousHash = store.evidenceHeadHash;
  const unsigned = JSON.stringify({
    ...params,
    timestamp,
    previousHash,
  });
  const hash = hashEvidencePayload(unsigned);
  const entry: EvidenceLogEntry = {
    id: randomUUID(),
    timestamp,
    previousHash,
    hash,
    ...params,
  };
  store.evidenceHeadHash = hash;
  return entry;
}

export async function persistStoreWithEvidence(
  store: StoreData,
  evidenceEntries: EvidenceLogEntry[],
): Promise<void> {
  await ensureDataFiles();
  if (evidenceEntries.length > 0) {
    const lines = evidenceEntries.map((entry) => JSON.stringify(entry)).join("\n");
    await appendFile(EVIDENCE_FILE, `${lines}\n`, "utf8");
  }
  await writeStore(store);
}

