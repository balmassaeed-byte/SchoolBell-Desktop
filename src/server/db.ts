import fs from 'node:fs';
import path from 'node:path';
import type { Database as SqlJsDatabase, SqlValue } from 'sql.js';
import initSqlJs from 'sql.js/dist/sql-wasm-inline.js';
import { generatePeriodScheduleFromRecess } from '../shared/recess';
import {
  ALL_DAYS,
  DEFAULT_SUBJECTS,
  DEFAULT_TEACHERS,
  GRADES,
} from '../shared/subjects';
import {
  ArabicDayName,
  BellEventKey,
  BellLogEntry,
  CustomSoundMeta,
  GradeId,
  ScheduleSlot,
  SchoolSettings,
  SlotStatus,
  SubjectDefinition,
  TeacherDefinition,
} from '../shared/types';

export function resolveDataDir(): string {
  const custom = process.env.SCHOOLBELL_DATA_DIR?.trim();
  if (custom) {
    return path.resolve(custom);
  }
  return path.resolve(process.cwd(), 'data');
}

export const DATA_DIR = resolveDataDir();
export const DB_PATH = path.join(DATA_DIR, 'schoolbell.db');

export const DEFAULT_BACKGROUND_URL =
  '/src/assets/images/school_campus_bg_1796576270123.jpg';

export const DEFAULT_SETTINGS: SchoolSettings = {
  schoolName: 'مدرسة الحميدية الثانوية للبنين',
  motto: 'بالعلم نرتقي ... وبالقيم نتميز',
  principalName: 'أحمد هلال الشبار',
  backgroundUrl: DEFAULT_BACKGROUND_URL,
  defaultPeriodMinutes: 45,
  defaultBreakMinutes: 5,
  firstPeriodStartTime: '08:00',
  recessAfterPeriod: 3,
  recessMinutes: 15,
  schoolDays: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'],
  volume: 85,
  autoBellEnabled: true,
  bellPaused: false,
  bellAnimationEnabled: true,
  hourglassAnimationEnabled: true,
  animationSpeed: 1,
  glowIntensity: 1,
  clock24h: true,
  clockDisplayMode: 'digital',
  digitalClockStyle: 'royal_classic',
  analogClockStyle: 'royal_roman',
  launchWithWindows: false,
  arabicFont: 'cairo',
  digitsFont: 'jetbrains-mono',
  fontScale: 1,
  soundProfiles: {
    period_start: { bellType: 'classic_brass' },
    period_end: { bellType: 'double_school_bell' },
    break_start: { bellType: 'westminster_chime' },
    break_end: { bellType: 'classic_brass' },
  },
};

const STANDARD_PERIOD_TIMES = generatePeriodScheduleFromRecess({
  firstPeriodStartTime: DEFAULT_SETTINGS.firstPeriodStartTime,
  periodMinutes: DEFAULT_SETTINGS.defaultPeriodMinutes,
  shortBreakMinutes: DEFAULT_SETTINGS.defaultBreakMinutes,
  recessAfterPeriod: DEFAULT_SETTINGS.recessAfterPeriod,
  recessMinutes: DEFAULT_SETTINGS.recessMinutes,
  periodCount: 7,
});

// Subject rotation matrix per grade & day/period so every grade has an authentic Jordanian timetable
const GRADE_SUBJECT_ROTATIONS: Record<GradeId, string[]> = {
  'grade-4': ['math', 'arabic', 'science', 'english', 'islamic', 'national', 'art'],
  'grade-5': ['science', 'math', 'arabic', 'english', 'islamic', 'geography', 'pe'],
  'grade-6': ['english', 'arabic', 'math', 'science', 'history', 'islamic', 'cs'],
  'grade-7': ['physics', 'math', 'english', 'arabic', 'science', 'history', 'islamic'],
  'grade-8': ['chemistry', 'english', 'math', 'arabic', 'biology', 'cs', 'geography'],
  'grade-9': ['biology', 'physics', 'math', 'arabic', 'english', 'chemistry', 'national'],
  'grade-10': ['history', 'cs', 'math', 'physics', 'arabic', 'english', 'finance'],
  'grade-11': ['geography', 'arabic', 'chemistry', 'english', 'math', 'islamic', 'cs'],
  'grade-12': ['cs', 'math', 'physics', 'arabic', 'english', 'islamic', 'chemistry'],
};

const SUBJECT_TO_TEACHER: Record<string, string> = {
  math: 'أ. خالد السرحان',
  science: 'أ. رامي العمري',
  english: 'أ. طارق بني خالد',
  physics: 'أ. عمر الزعبي',
  chemistry: 'أ. سامر العيسى',
  biology: 'أ. رامي العمري',
  history: 'أ. نضال الشرعة',
  geography: 'أ. نضال الشرعة',
  cs: 'أ. بسام المساعيد',
  arabic: 'أ. محمود الشبول',
  islamic: 'أ. حسام الخالدي',
  national: 'أ. حسام الخالدي',
  art: 'أ. زيد الحوامدة',
  pe: 'أ. زيد الحوامدة',
  finance: 'أ. خالد السرحان',
};

type BindParam = SqlValue | undefined;

function normalizeParams(params: BindParam[]): SqlValue[] {
  return params.map((p) => (p === undefined ? null : p));
}

export class SchoolDatabase {
  public dataDir: string;
  public dbPath: string;
  private readonly hasCustomDir: boolean;
  private db: SqlJsDatabase | null = null;
  private initPromise: Promise<void> | null = null;

  constructor(customDataDir?: string) {
    this.hasCustomDir = Boolean(customDataDir);
    this.dataDir = customDataDir ? path.resolve(customDataDir) : DATA_DIR;
    this.dbPath = path.join(this.dataDir, 'schoolbell.db');
  }

  async init(): Promise<void> {
    if (this.db) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      if (!this.hasCustomDir) {
        this.dataDir = resolveDataDir();
        this.dbPath = path.join(this.dataDir, 'schoolbell.db');
      }
      fs.mkdirSync(this.dataDir, { recursive: true });
      await this.checkpointLegacyWalIfPresent();

      const resolvedInit =
        typeof initSqlJs === 'function'
          ? initSqlJs
          : (initSqlJs as unknown as { default: typeof initSqlJs }).default;
      const SQL = await resolvedInit();

      if (fs.existsSync(this.dbPath)) {
        const fileBytes = fs.readFileSync(this.dbPath);
        this.db = new SQL.Database(new Uint8Array(fileBytes));
      } else {
        this.db = new SQL.Database();
      }

      this.initSchema();
      const didMutate = this.seedInitialDataIfEmpty();
      if (didMutate || !fs.existsSync(this.dbPath)) {
        this.persistToDisk();
      }
    })();

    return this.initPromise;
  }

  private async checkpointLegacyWalIfPresent(): Promise<void> {
    const walPath = `${this.dbPath}-wal`;
    if (!fs.existsSync(walPath) || !fs.existsSync(this.dbPath)) return;

    const nodeMajor = Number((process.versions?.node || '0').split('.')[0]);
    if (nodeMajor < 22) return;

    try {
      const mod = await import('node:sqlite');
      const nativeDb = new mod.DatabaseSync(this.dbPath);
      nativeDb.exec('PRAGMA wal_checkpoint(TRUNCATE); PRAGMA journal_mode = DELETE;');
      nativeDb.close();
    } catch (err) {
      console.warn('Could not checkpoint legacy WAL database:', err);
    }
  }

  private requireDb(): SqlJsDatabase {
    if (!this.db) {
      throw new Error('SchoolDatabase has not been initialized. Call await schoolDb.init() first.');
    }
    return this.db;
  }

  private persistToDisk(): void {
    const db = this.requireDb();
    fs.mkdirSync(this.dataDir, { recursive: true });
    const data = Buffer.from(db.export());
    const tmpPath = `${this.dbPath}.tmp`;
    fs.writeFileSync(tmpPath, data);
    try {
      fs.renameSync(tmpPath, this.dbPath);
    } catch {
      fs.writeFileSync(this.dbPath, data);
      try {
        fs.rmSync(tmpPath, { force: true });
      } catch {
        // Ignore temp cleanup failure
      }
    }
  }

  private queryAll<T extends Record<string, SqlValue>>(
    sql: string,
    ...params: BindParam[]
  ): T[] {
    const db = this.requireDb();
    const stmt = db.prepare(sql);
    try {
      if (params.length > 0) {
        stmt.bind(normalizeParams(params));
      }
      const rows: T[] = [];
      while (stmt.step()) {
        rows.push(stmt.getAsObject() as T);
      }
      return rows;
    } finally {
      stmt.free();
    }
  }

  private queryGet<T extends Record<string, SqlValue>>(
    sql: string,
    ...params: BindParam[]
  ): T | undefined {
    const rows = this.queryAll<T>(sql, ...params);
    return rows[0];
  }

  private runStmt(sql: string, ...params: BindParam[]): void {
    const db = this.requireDb();
    const stmt = db.prepare(sql);
    try {
      if (params.length > 0) {
        stmt.bind(normalizeParams(params));
      }
      stmt.step();
    } finally {
      stmt.free();
    }
  }

  private withTransaction(fn: () => void): void {
    const db = this.requireDb();
    db.run('BEGIN');
    try {
      fn();
      db.run('COMMIT');
    } catch (err) {
      try {
        db.run('ROLLBACK');
      } catch {
        // Ignore rollback errors if transaction already closed
      }
      throw err;
    }
  }

  private initSchema() {
    const db = this.requireDb();
    db.exec(`
      PRAGMA foreign_keys = ON;

      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS subjects (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        icon_key TEXT NOT NULL,
        color_theme TEXT NOT NULL,
        is_custom INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS teachers (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        specialty TEXT NOT NULL DEFAULT ''
      );

      CREATE TABLE IF NOT EXISTS schedules (
        id TEXT PRIMARY KEY,
        grade_id TEXT NOT NULL,
        day_name TEXT NOT NULL,
        period_number INTEGER NOT NULL,
        subject_id TEXT NOT NULL,
        teacher TEXT NOT NULL,
        start_time TEXT NOT NULL,
        end_time TEXT NOT NULL,
        break_minutes INTEGER NOT NULL DEFAULT 5,
        status TEXT NOT NULL DEFAULT 'active',
        UNIQUE(grade_id, day_name, period_number)
      );

      CREATE TABLE IF NOT EXISTS bell_logs (
        id TEXT PRIMARY KEY,
        timestamp TEXT NOT NULL,
        day_name TEXT NOT NULL,
        period_number INTEGER NOT NULL,
        event_type TEXT NOT NULL,
        description TEXT NOT NULL,
        mode TEXT NOT NULL,
        dedup_key TEXT UNIQUE
      );

      CREATE TABLE IF NOT EXISTS custom_sounds (
        event_key TEXT PRIMARY KEY,
        file_name TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        data_url TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
    `);
  }

  private seedInitialDataIfEmpty(): boolean {
    let mutated = false;
    const db = this.requireDb();

    const settingsRow = this.queryGet<{ value: string }>(
      'SELECT value FROM settings WHERE key = ?',
      'app_settings'
    );
    if (!settingsRow) {
      this.runStmt(
        'INSERT INTO settings (key, value) VALUES (?, ?)',
        'app_settings',
        JSON.stringify(DEFAULT_SETTINGS)
      );
      mutated = true;
    }

    const subjCount = this.queryGet<{ cnt: number }>(
      'SELECT COUNT(*) as cnt FROM subjects'
    );
    if ((subjCount?.cnt ?? 0) === 0) {
      this.withTransaction(() => {
        for (const s of DEFAULT_SUBJECTS) {
          this.runStmt(
            'INSERT INTO subjects (id, name, icon_key, color_theme, is_custom) VALUES (?, ?, ?, ?, ?)',
            s.id,
            s.name,
            s.iconKey,
            s.colorTheme,
            s.isCustom ? 1 : 0
          );
        }
      });
      mutated = true;
    }

    const teacherCount = this.queryGet<{ cnt: number }>(
      'SELECT COUNT(*) as cnt FROM teachers'
    );
    if ((teacherCount?.cnt ?? 0) === 0) {
      this.withTransaction(() => {
        for (const t of DEFAULT_TEACHERS) {
          this.runStmt(
            'INSERT INTO teachers (id, name, specialty) VALUES (?, ?, ?)',
            t.id,
            t.name,
            t.specialty
          );
        }
      });
      mutated = true;
    }

    const scheduleCount = this.queryGet<{ cnt: number }>(
      'SELECT COUNT(*) as cnt FROM schedules'
    );
    if ((scheduleCount?.cnt ?? 0) === 0) {
      const schoolDays: ArabicDayName[] = [
        'الأحد',
        'الاثنين',
        'الثلاثاء',
        'الأربعاء',
        'الخميس',
      ];
      this.withTransaction(() => {
        schoolDays.forEach((day, dayIdx) => {
          GRADES.forEach((grade) => {
            const rotation = GRADE_SUBJECT_ROTATIONS[grade.id];
            STANDARD_PERIOD_TIMES.forEach((p, pIdx) => {
              const subjectId =
                dayIdx === 0 && pIdx === 0
                  ? rotation[0]
                  : rotation[(pIdx + dayIdx) % rotation.length];
              const teacher = SUBJECT_TO_TEACHER[subjectId] || 'أ. معلم المادة';
              const id = `${grade.id}__${day}__${p.periodNumber}`;
              this.runStmt(
                `INSERT INTO schedules
                  (id, grade_id, day_name, period_number, subject_id, teacher, start_time, end_time, break_minutes, status)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                id,
                grade.id,
                day,
                p.periodNumber,
                subjectId,
                teacher,
                p.startTime,
                p.endTime,
                p.breakMinutes,
                'active'
              );
            });
          });
        });
      });
      mutated = true;
    }

    // Migrate legacy 'التربية الوطنية' subject name to 'الدراسات الاجتماعية' only when present
    this.runStmt(
      'UPDATE subjects SET name = ? WHERE id = ? AND name = ?',
      'الدراسات الاجتماعية',
      'national',
      'التربية الوطنية'
    );
    if (db.getRowsModified() > 0) mutated = true;

    this.runStmt(
      'UPDATE teachers SET specialty = ? WHERE id = ? AND specialty = ?',
      'التربية الإسلامية والدراسات الاجتماعية',
      't9',
      'التربية الإسلامية والوطنية'
    );
    if (db.getRowsModified() > 0) mutated = true;

    const initialBackupPath = path.join(this.dataDir, 'schoolbell-initial-backup.json');
    if (!fs.existsSync(initialBackupPath) || mutated) {
      fs.writeFileSync(
        initialBackupPath,
        JSON.stringify(this.exportFullBackupJson(), null, 2),
        'utf-8'
      );
    }

    return mutated;
  }

  getSettings(): SchoolSettings {
    const row = this.queryGet<{ value: string }>(
      'SELECT value FROM settings WHERE key = ?',
      'app_settings'
    );
    if (!row) return DEFAULT_SETTINGS;
    try {
      const parsed = JSON.parse(row.value) as Partial<SchoolSettings>;
      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        soundProfiles: {
          ...DEFAULT_SETTINGS.soundProfiles,
          ...(parsed.soundProfiles || {}),
        },
      };
    } catch {
      return DEFAULT_SETTINGS;
    }
  }

  updateSettings(next: Partial<SchoolSettings>): SchoolSettings {
    const current = this.getSettings();
    const merged: SchoolSettings = {
      ...current,
      ...next,
      soundProfiles: {
        ...current.soundProfiles,
        ...(next.soundProfiles || {}),
      },
    };
    this.runStmt(
      'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
      'app_settings',
      JSON.stringify(merged)
    );
    this.persistToDisk();
    return merged;
  }

  getSubjects(): SubjectDefinition[] {
    const rows = this.queryAll<{
      id: string;
      name: string;
      icon_key: string;
      color_theme: SubjectDefinition['colorTheme'];
      is_custom: number;
    }>('SELECT id, name, icon_key, color_theme, is_custom FROM subjects');
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      iconKey: r.icon_key,
      colorTheme: r.color_theme,
      isCustom: Number(r.is_custom) === 1,
    }));
  }

  addSubject(subj: Omit<SubjectDefinition, 'id'> & { id?: string }): SubjectDefinition {
    const id = subj.id || `subj-${Date.now()}`;
    this.runStmt(
      'INSERT OR REPLACE INTO subjects (id, name, icon_key, color_theme, is_custom) VALUES (?, ?, ?, ?, ?)',
      id,
      subj.name.trim(),
      subj.iconKey,
      subj.colorTheme,
      1
    );
    this.persistToDisk();
    return {
      id,
      name: subj.name.trim(),
      iconKey: subj.iconKey,
      colorTheme: subj.colorTheme,
      isCustom: true,
    };
  }

  deleteSubject(id: string): void {
    this.runStmt('DELETE FROM subjects WHERE id = ? AND is_custom = 1', id);
    this.persistToDisk();
  }

  getTeachers(): TeacherDefinition[] {
    return this.queryAll<{ id: string; name: string; specialty: string }>(
      'SELECT id, name, specialty FROM teachers ORDER BY name'
    );
  }

  addTeacher(name: string, specialty: string): TeacherDefinition {
    const id = `teacher-${Date.now()}`;
    this.runStmt(
      'INSERT INTO teachers (id, name, specialty) VALUES (?, ?, ?)',
      id,
      name.trim(),
      specialty.trim()
    );
    this.persistToDisk();
    return { id, name: name.trim(), specialty: specialty.trim() };
  }

  deleteTeacher(id: string): void {
    this.runStmt('DELETE FROM teachers WHERE id = ?', id);
    this.persistToDisk();
  }

  getSchedules(): ScheduleSlot[] {
    const rows = this.queryAll<{
      id: string;
      grade_id: GradeId;
      day_name: ArabicDayName;
      period_number: number;
      subject_id: string;
      teacher: string;
      start_time: string;
      end_time: string;
      break_minutes: number;
      status: SlotStatus;
    }>(
      `SELECT id, grade_id, day_name, period_number, subject_id, teacher, start_time, end_time, break_minutes, status
       FROM schedules
       ORDER BY day_name, period_number, grade_id`
    );

    return rows.map((r) => ({
      id: r.id,
      gradeId: r.grade_id,
      dayName: r.day_name,
      periodNumber: Number(r.period_number),
      subjectId: r.subject_id,
      teacher: r.teacher,
      startTime: r.start_time,
      endTime: r.end_time,
      breakMinutes: Number(r.break_minutes),
      status: r.status,
    }));
  }

  private upsertScheduleSlotInternal(
    slot: Omit<ScheduleSlot, 'id'> & { id?: string }
  ): ScheduleSlot {
    const id = `${slot.gradeId}__${slot.dayName}__${slot.periodNumber}`;
    this.runStmt(
      `INSERT INTO schedules
        (id, grade_id, day_name, period_number, subject_id, teacher, start_time, end_time, break_minutes, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(grade_id, day_name, period_number) DO UPDATE SET
         subject_id = excluded.subject_id,
         teacher = excluded.teacher,
         start_time = excluded.start_time,
         end_time = excluded.end_time,
         break_minutes = excluded.break_minutes,
         status = excluded.status`,
      id,
      slot.gradeId,
      slot.dayName,
      slot.periodNumber,
      slot.subjectId,
      slot.teacher,
      slot.startTime,
      slot.endTime,
      slot.breakMinutes,
      slot.status || 'active'
    );
    return { ...slot, id };
  }

  upsertScheduleSlot(slot: Omit<ScheduleSlot, 'id'> & { id?: string }): ScheduleSlot {
    const saved = this.upsertScheduleSlotInternal(slot);
    this.persistToDisk();
    return saved;
  }

  deleteScheduleSlot(id: string): void {
    this.runStmt('DELETE FROM schedules WHERE id = ?', id);
    this.persistToDisk();
  }

  copyDaySchedule(params: {
    sourceDay: ArabicDayName;
    targetDay: ArabicDayName;
    gradeId?: GradeId | 'all';
  }): void {
    const { sourceDay, targetDay, gradeId } = params;
    if (sourceDay === targetDay) return;
    const rows =
      gradeId && gradeId !== 'all'
        ? this.getSchedules().filter(
            (s) => s.dayName === sourceDay && s.gradeId === gradeId
          )
        : this.getSchedules().filter((s) => s.dayName === sourceDay);

    this.withTransaction(() => {
      if (gradeId && gradeId !== 'all') {
        this.runStmt(
          'DELETE FROM schedules WHERE day_name = ? AND grade_id = ?',
          targetDay,
          gradeId
        );
      } else {
        this.runStmt('DELETE FROM schedules WHERE day_name = ?', targetDay);
      }
      for (const s of rows) {
        this.upsertScheduleSlotInternal({
          ...s,
          dayName: targetDay,
        });
      }
    });
    this.persistToDisk();
  }

  copyGradeSchedule(params: { sourceGradeId: GradeId; targetGradeId: GradeId }): void {
    const { sourceGradeId, targetGradeId } = params;
    if (sourceGradeId === targetGradeId) return;
    const rows = this.getSchedules().filter((s) => s.gradeId === sourceGradeId);

    this.withTransaction(() => {
      this.runStmt('DELETE FROM schedules WHERE grade_id = ?', targetGradeId);
      for (const s of rows) {
        this.upsertScheduleSlotInternal({
          ...s,
          gradeId: targetGradeId,
        });
      }
    });
    this.persistToDisk();
  }

  applyPeriodTimesGlobally(
    times: Array<{
      periodNumber: number;
      startTime: string;
      endTime: string;
      breakMinutes: number;
    }>
  ): void {
    this.withTransaction(() => {
      for (const t of times) {
        this.runStmt(
          'UPDATE schedules SET start_time = ?, end_time = ?, break_minutes = ? WHERE period_number = ?',
          t.startTime,
          t.endTime,
          t.breakMinutes,
          t.periodNumber
        );
      }
    });
    this.persistToDisk();
  }

  importSchedules(slots: ScheduleSlot[]): void {
    this.withTransaction(() => {
      for (const s of slots) {
        if (!s.gradeId || !ALL_DAYS.includes(s.dayName) || !s.periodNumber) continue;
        this.upsertScheduleSlotInternal(s);
      }
    });
    this.persistToDisk();
  }

  getBellLogs(limit = 150): BellLogEntry[] {
    const rows = this.queryAll<{
      id: string;
      timestamp: string;
      day_name: ArabicDayName;
      period_number: number;
      event_type: BellLogEntry['eventType'];
      description: string;
      mode: 'auto' | 'manual';
      dedup_key: string | null;
    }>(
      `SELECT id, timestamp, day_name, period_number, event_type, description, mode, dedup_key
       FROM bell_logs
       ORDER BY timestamp DESC
       LIMIT ?`,
      limit
    );

    return rows.map((r) => ({
      id: r.id,
      timestamp: r.timestamp,
      dayName: r.day_name,
      periodNumber: Number(r.period_number),
      eventType: r.event_type,
      description: r.description,
      mode: r.mode,
      dedupKey: r.dedup_key ?? undefined,
    }));
  }

  addBellLog(entry: Omit<BellLogEntry, 'id'>): { inserted: boolean; entry?: BellLogEntry } {
    if (entry.dedupKey) {
      const existing = this.queryGet<{ id: string }>(
        'SELECT id FROM bell_logs WHERE dedup_key = ?',
        entry.dedupKey
      );
      if (existing) return { inserted: false };
    }
    const id = `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    this.runStmt(
      `INSERT INTO bell_logs
        (id, timestamp, day_name, period_number, event_type, description, mode, dedup_key)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      entry.timestamp,
      entry.dayName,
      entry.periodNumber,
      entry.eventType,
      entry.description,
      entry.mode,
      entry.dedupKey ?? null
    );
    this.persistToDisk();
    return { inserted: true, entry: { ...entry, id } };
  }

  clearBellLogs(): void {
    this.runStmt('DELETE FROM bell_logs');
    this.persistToDisk();
  }

  getCustomSounds(): CustomSoundMeta[] {
    const rows = this.queryAll<{
      event_key: BellEventKey;
      file_name: string;
      mime_type: string;
      data_url: string;
      updated_at: string;
    }>(
      'SELECT event_key, file_name, mime_type, data_url, updated_at FROM custom_sounds'
    );
    return rows.map((r) => ({
      eventKey: r.event_key,
      fileName: r.file_name,
      mimeType: r.mime_type,
      dataUrl: r.data_url,
      updatedAt: r.updated_at,
    }));
  }

  saveCustomSound(sound: CustomSoundMeta): void {
    this.runStmt(
      `INSERT OR REPLACE INTO custom_sounds
        (event_key, file_name, mime_type, data_url, updated_at)
       VALUES (?, ?, ?, ?, ?)`,
      sound.eventKey,
      sound.fileName,
      sound.mimeType,
      sound.dataUrl || '',
      sound.updatedAt
    );
    this.persistToDisk();
  }

  deleteCustomSound(eventKey: BellEventKey): void {
    this.runStmt('DELETE FROM custom_sounds WHERE event_key = ?', eventKey);
    this.persistToDisk();
  }

  exportFullBackupJson() {
    return {
      app: 'SchoolBell – SMART SCHOOL BELL',
      exportedAt: new Date().toISOString(),
      settings: this.getSettings(),
      subjects: this.getSubjects(),
      teachers: this.getTeachers(),
      schedules: this.getSchedules(),
      bellLogs: this.getBellLogs(500),
    };
  }

  restoreFromBackupJson(payload: {
    settings?: SchoolSettings;
    subjects?: SubjectDefinition[];
    teachers?: TeacherDefinition[];
    schedules?: ScheduleSlot[];
  }) {
    this.withTransaction(() => {
      if (payload.settings) {
        const current = this.getSettings();
        const merged: SchoolSettings = {
          ...current,
          ...payload.settings,
          soundProfiles: {
            ...current.soundProfiles,
            ...(payload.settings.soundProfiles || {}),
          },
        };
        this.runStmt(
          'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
          'app_settings',
          JSON.stringify(merged)
        );
      }
      if (Array.isArray(payload.subjects) && payload.subjects.length > 0) {
        for (const s of payload.subjects) {
          this.runStmt(
            'INSERT OR REPLACE INTO subjects (id, name, icon_key, color_theme, is_custom) VALUES (?, ?, ?, ?, ?)',
            s.id,
            s.name,
            s.iconKey,
            s.colorTheme,
            s.isCustom ? 1 : 0
          );
        }
      }
      if (Array.isArray(payload.teachers) && payload.teachers.length > 0) {
        for (const t of payload.teachers) {
          this.runStmt(
            'INSERT OR REPLACE INTO teachers (id, name, specialty) VALUES (?, ?, ?)',
            t.id,
            t.name,
            t.specialty
          );
        }
      }
      if (Array.isArray(payload.schedules) && payload.schedules.length > 0) {
        this.runStmt('DELETE FROM schedules');
        for (const s of payload.schedules) {
          this.upsertScheduleSlotInternal(s);
        }
      }
    });
    this.persistToDisk();
  }

  close(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
      this.initPromise = null;
    }
  }
}

export const schoolDb = new SchoolDatabase();
