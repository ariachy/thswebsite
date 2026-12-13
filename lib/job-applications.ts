// ============================================
// Job applications ("Join us" form)
//
// Stored as files, not in the database, so the feature needs no database
// change on the server:
//
//   <app folder>/private/job-applications/<id>/application.json
//   <app folder>/private/job-applications/<id>/cv.<pdf|doc|docx|jpg|png>
//
// The "private" folder is outside "public", so neither the website nor the
// web server ever hands these files out. Only the admin panel can read them
// (app/api/admin/job-applications).
//
// Retention: every application, with its CV, is deleted automatically after
// RETENTION_MONTHS. The clean-up runs whenever a new application arrives and
// whenever the admin list is opened, so no scheduled job is needed.
// ============================================

import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';

export const RETENTION_MONTHS = 6;

export const APPLICATIONS_DIR = path.join(process.cwd(), 'private', 'job-applications');

export interface StoredCv {
  originalName: string;
  storedName: string;
  size: number;
  type: string;
}

export interface JobApplication {
  id: string;
  createdAt: string;
  deleteAfter: string;
  locale: string;
  name: string;
  email: string;
  phone: string;
  /** Kitchen, Front of House, Bar, Cleaning, Admin (one or more). Missing on applications sent before 9 Dec 2026. */
  positions?: string[];
  availability: string;
  message: string;
  cv: StoredCv | null;
}

// --- CV file checks -------------------------------------------------------

export const CV_MAX_BYTES = 5 * 1024 * 1024;

const CV_TYPES: Record<string, { mime: string; magic: number[][] }> = {
  pdf: { mime: 'application/pdf', magic: [[0x25, 0x50, 0x44, 0x46]] },
  docx: {
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    magic: [[0x50, 0x4b, 0x03, 0x04]],
  },
  doc: { mime: 'application/msword', magic: [[0xd0, 0xcf, 0x11, 0xe0]] },
  jpg: { mime: 'image/jpeg', magic: [[0xff, 0xd8, 0xff]] },
  jpeg: { mime: 'image/jpeg', magic: [[0xff, 0xd8, 0xff]] },
  png: { mime: 'image/png', magic: [[0x89, 0x50, 0x4e, 0x47]] },
};

/** Returns the file extension to store, or null when the file is not an accepted CV. */
export function checkCv(fileName: string, bytes: Buffer): { ext: string; mime: string } | null {
  const ext = (fileName.split('.').pop() || '').toLowerCase();
  const kind = CV_TYPES[ext];
  if (!kind) return null;
  // Check the first bytes too: a renamed file of another type is refused
  const ok = kind.magic.some((sig) => sig.every((b, i) => bytes[i] === b));
  if (!ok) return null;
  return { ext: ext === 'jpeg' ? 'jpg' : ext, mime: kind.mime };
}

export function mimeForStoredName(storedName: string): string {
  const ext = (storedName.split('.').pop() || '').toLowerCase();
  return CV_TYPES[ext]?.mime || 'application/octet-stream';
}

// --- Storage --------------------------------------------------------------

const ID_PATTERN = /^[a-f0-9]{24}$/;

export function isValidId(id: unknown): id is string {
  return typeof id === 'string' && ID_PATTERN.test(id);
}

async function ensureDir() {
  await fs.mkdir(APPLICATIONS_DIR, { recursive: true });
  // Second lock, in case the folder is ever placed under a web root:
  // the web server refuses every request for it.
  const lock = path.join(path.dirname(APPLICATIONS_DIR), '.htaccess');
  try {
    await fs.access(lock);
  } catch {
    await fs.writeFile(lock, 'Require all denied\nDeny from all\n');
  }
}

function addMonths(date: Date, months: number): Date {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
}

export async function saveApplication(
  data: Omit<JobApplication, 'id' | 'createdAt' | 'deleteAfter' | 'cv'>,
  cv: { bytes: Buffer; originalName: string; ext: string; mime: string } | null
): Promise<JobApplication> {
  await ensureDir();
  const id = crypto.randomBytes(12).toString('hex');
  const dir = path.join(APPLICATIONS_DIR, id);
  await fs.mkdir(dir);

  const now = new Date();
  let storedCv: StoredCv | null = null;
  if (cv) {
    const storedName = `cv.${cv.ext}`;
    await fs.writeFile(path.join(dir, storedName), cv.bytes);
    storedCv = {
      originalName: cv.originalName.slice(0, 120),
      storedName,
      size: cv.bytes.length,
      type: cv.mime,
    };
  }

  const record: JobApplication = {
    ...data,
    id,
    createdAt: now.toISOString(),
    deleteAfter: addMonths(now, RETENTION_MONTHS).toISOString(),
    cv: storedCv,
  };
  await fs.writeFile(path.join(dir, 'application.json'), JSON.stringify(record, null, 2));
  return record;
}

export async function readApplication(id: string): Promise<JobApplication | null> {
  if (!isValidId(id)) return null;
  try {
    const raw = await fs.readFile(path.join(APPLICATIONS_DIR, id, 'application.json'), 'utf8');
    return JSON.parse(raw) as JobApplication;
  } catch {
    return null;
  }
}

export async function readCv(id: string): Promise<{ bytes: Buffer; app: JobApplication } | null> {
  const app = await readApplication(id);
  if (!app || !app.cv) return null;
  try {
    const bytes = await fs.readFile(path.join(APPLICATIONS_DIR, id, app.cv.storedName));
    return { bytes, app };
  } catch {
    return null;
  }
}

export async function deleteApplication(id: string): Promise<boolean> {
  if (!isValidId(id)) return false;
  try {
    await fs.rm(path.join(APPLICATIONS_DIR, id), { recursive: true, force: true });
    return true;
  } catch {
    return false;
  }
}

/** Deletes every application whose retention period has ended. Returns how many. */
export async function purgeExpired(): Promise<number> {
  let names: string[];
  try {
    names = await fs.readdir(APPLICATIONS_DIR);
  } catch {
    return 0;
  }
  const now = Date.now();
  let removed = 0;
  for (const name of names) {
    if (!isValidId(name)) continue;
    const app = await readApplication(name);
    const due = app ? Date.parse(app.deleteAfter) : NaN;
    if (Number.isFinite(due) && due <= now) {
      if (await deleteApplication(name)) removed++;
    }
  }
  return removed;
}

export async function listApplications(): Promise<JobApplication[]> {
  let names: string[];
  try {
    names = await fs.readdir(APPLICATIONS_DIR);
  } catch {
    return [];
  }
  const apps: JobApplication[] = [];
  for (const name of names) {
    if (!isValidId(name)) continue;
    const app = await readApplication(name);
    if (app) apps.push(app);
  }
  return apps.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
