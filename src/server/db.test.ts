import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { SchoolDatabase } from './db';

test('SchoolDatabase initializes cleanly with sql.js, persists to disk, and reloads', async () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'schoolbell-db-test-'));
  try {
    const db1 = new SchoolDatabase(tempDir);
    await db1.init();

    const subjects = db1.getSubjects();
    assert.ok(subjects.length >= 15);
    assert.ok(subjects.some((s) => s.id === 'national' && s.name === 'الدراسات الاجتماعية'));

    const schedules = db1.getSchedules();
    assert.equal(schedules.length, 9 * 5 * 7);

    db1.updateSettings({ volume: 63 });
    db1.addBellLog({
      timestamp: '2026-12-07T08:00:00.000Z',
      dayName: 'الأحد',
      periodNumber: 1,
      eventType: 'period_start',
      description: 'اختبار الجرس',
      mode: 'manual',
      dedupKey: 'test-dedup-1',
    });
    const dup = db1.addBellLog({
      timestamp: '2026-12-07T08:00:00.000Z',
      dayName: 'الأحد',
      periodNumber: 1,
      eventType: 'period_start',
      description: 'اختبار مكرر',
      mode: 'manual',
      dedupKey: 'test-dedup-1',
    });
    assert.equal(dup.inserted, false);
    db1.close();

    assert.ok(fs.existsSync(path.join(tempDir, 'schoolbell.db')));

    // Reopen from persisted SQLite file
    const db2 = new SchoolDatabase(tempDir);
    await db2.init();
    assert.equal(db2.getSettings().volume, 63);
    assert.equal(db2.getBellLogs().length, 1);
    assert.equal(db2.getBellLogs()[0].description, 'اختبار الجرس');
    db2.close();
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});
