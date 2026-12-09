import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { schoolDb } from './src/server/db';
import { BellEventKey } from './src/shared/types';

export interface StartServerOptions {
  port?: number;
  host?: string;
  distDir?: string;
  dataDir?: string;
}

export async function startServer(options?: StartServerOptions) {
  if (options?.dataDir && !process.env.SCHOOLBELL_DATA_DIR) {
    process.env.SCHOOLBELL_DATA_DIR = options.dataDir;
  }
  await schoolDb.init();

  const app = express();
  const PORT =
    options?.port !== undefined
      ? options.port
      : process.env.PORT !== undefined
        ? Number(process.env.PORT)
        : 3000;
  const HOST = options?.host || process.env.HOST || '0.0.0.0';

  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/bootstrap', (_req, res) => {
    res.json({
      settings: schoolDb.getSettings(),
      subjects: schoolDb.getSubjects(),
      teachers: schoolDb.getTeachers(),
      schedules: schoolDb.getSchedules(),
      bellLogs: schoolDb.getBellLogs(200),
      customSounds: schoolDb.getCustomSounds(),
    });
  });

  app.put('/api/settings', (req, res) => {
    const updated = schoolDb.updateSettings(req.body || {});
    res.json({ settings: updated });
  });

  app.post('/api/subjects', (req, res) => {
    const { name, iconKey, colorTheme } = req.body || {};
    if (!name || typeof name !== 'string' || !name.trim()) {
      res.status(400).json({ error: 'اسم المادة مطلوب' });
      return;
    }
    const created = schoolDb.addSubject({
      name: name.trim(),
      iconKey: iconKey || 'arabic',
      colorTheme: colorTheme || 'blue',
    });
    res.json({ subject: created, subjects: schoolDb.getSubjects() });
  });

  app.delete('/api/subjects/:id', (req, res) => {
    schoolDb.deleteSubject(req.params.id);
    res.json({ subjects: schoolDb.getSubjects() });
  });

  app.post('/api/teachers', (req, res) => {
    const { name, specialty } = req.body || {};
    if (!name || typeof name !== 'string' || !name.trim()) {
      res.status(400).json({ error: 'اسم المعلم مطلوب' });
      return;
    }
    const created = schoolDb.addTeacher(name.trim(), specialty || '');
    res.json({ teacher: created, teachers: schoolDb.getTeachers() });
  });

  app.delete('/api/teachers/:id', (req, res) => {
    schoolDb.deleteTeacher(req.params.id);
    res.json({ teachers: schoolDb.getTeachers() });
  });

  app.put('/api/schedules/slot', (req, res) => {
    const body = req.body || {};
    if (!body.gradeId || !body.dayName || !body.periodNumber || !body.startTime || !body.endTime) {
      res.status(400).json({ error: 'بيانات الحصة غير مكتملة' });
      return;
    }
    const saved = schoolDb.upsertScheduleSlot(body);
    res.json({ slot: saved, schedules: schoolDb.getSchedules() });
  });

  app.delete('/api/schedules/slot/:id', (req, res) => {
    schoolDb.deleteScheduleSlot(req.params.id);
    res.json({ schedules: schoolDb.getSchedules() });
  });

  app.post('/api/schedules/copy-day', (req, res) => {
    const { sourceDay, targetDay, gradeId } = req.body || {};
    if (!sourceDay || !targetDay) {
      res.status(400).json({ error: 'يرجى تحديد اليوم المصدر واليوم الهدف' });
      return;
    }
    schoolDb.copyDaySchedule({ sourceDay, targetDay, gradeId });
    res.json({ schedules: schoolDb.getSchedules() });
  });

  app.post('/api/schedules/copy-grade', (req, res) => {
    const { sourceGradeId, targetGradeId } = req.body || {};
    if (!sourceGradeId || !targetGradeId) {
      res.status(400).json({ error: 'يرجى تحديد الصف المصدر والصف الهدف' });
      return;
    }
    schoolDb.copyGradeSchedule({ sourceGradeId, targetGradeId });
    res.json({ schedules: schoolDb.getSchedules() });
  });

  app.post('/api/schedules/global-times', (req, res) => {
    const { times } = req.body || {};
    if (!Array.isArray(times)) {
      res.status(400).json({ error: 'صيغة أوقات الحصص غير صحيحة' });
      return;
    }
    schoolDb.applyPeriodTimesGlobally(times);
    res.json({ schedules: schoolDb.getSchedules() });
  });

  app.post('/api/schedules/import', (req, res) => {
    const { slots } = req.body || {};
    if (!Array.isArray(slots)) {
      res.status(400).json({ error: 'بيانات الاستيراد غير صالحة' });
      return;
    }
    schoolDb.importSchedules(slots);
    res.json({ schedules: schoolDb.getSchedules() });
  });

  app.get('/api/schedules/export', (_req, res) => {
    res.json({
      exportedAt: new Date().toISOString(),
      slots: schoolDb.getSchedules(),
    });
  });

  app.post('/api/bell-logs', (req, res) => {
    const body = req.body || {};
    const result = schoolDb.addBellLog({
      timestamp: body.timestamp || new Date().toISOString(),
      dayName: body.dayName || 'الأحد',
      periodNumber: Number(body.periodNumber) || 1,
      eventType: body.eventType || 'manual_test',
      description: body.description || 'تشغيل جرس',
      mode: body.mode === 'auto' ? 'auto' : 'manual',
      dedupKey: body.dedupKey,
    });
    res.json({
      inserted: result.inserted,
      bellLogs: schoolDb.getBellLogs(200),
    });
  });

  app.delete('/api/bell-logs', (_req, res) => {
    schoolDb.clearBellLogs();
    res.json({ bellLogs: [] });
  });

  app.post('/api/sounds/:eventKey', (req, res) => {
    const eventKey = req.params.eventKey as BellEventKey;
    const { fileName, mimeType, dataUrl } = req.body || {};
    if (!fileName || !dataUrl) {
      res.status(400).json({ error: 'ملف الصوت غير مكتمل' });
      return;
    }
    schoolDb.saveCustomSound({
      eventKey,
      fileName,
      mimeType: mimeType || 'audio/mpeg',
      dataUrl,
      updatedAt: new Date().toISOString(),
    });
    res.json({ customSounds: schoolDb.getCustomSounds() });
  });

  app.delete('/api/sounds/:eventKey', (req, res) => {
    const eventKey = req.params.eventKey as BellEventKey;
    schoolDb.deleteCustomSound(eventKey);
    res.json({ customSounds: schoolDb.getCustomSounds() });
  });

  app.get('/api/backup/json', (_req, res) => {
    const backup = schoolDb.exportFullBackupJson();
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="schoolbell-backup.json"'
    );
    res.json(backup);
  });

  app.get('/api/backup/sqlite', (_req, res) => {
    if (!fs.existsSync(schoolDb.dbPath)) {
      res.status(404).json({ error: 'ملف قاعدة البيانات غير موجود' });
      return;
    }
    res.download(schoolDb.dbPath, 'schoolbell.db');
  });

  app.post('/api/backup/restore', (req, res) => {
    schoolDb.restoreFromBackupJson(req.body || {});
    res.json({
      settings: schoolDb.getSettings(),
      subjects: schoolDb.getSubjects(),
      teachers: schoolDb.getTeachers(),
      schedules: schoolDb.getSchedules(),
      bellLogs: schoolDb.getBellLogs(200),
    });
  });

  const isProd = process.env.NODE_ENV === 'production' || Boolean(options?.distDir);
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = options?.distDir
      ? path.resolve(options.distDir)
      : process.env.SCHOOLBELL_DIST_DIR
        ? path.resolve(process.env.SCHOOLBELL_DIST_DIR)
        : path.resolve(process.cwd(), 'dist');
    app.use(
      express.static(distDir, {
        maxAge: '1h',
        etag: true,
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return new Promise<{ port: number; close: () => Promise<void> }>((resolve, reject) => {
    const server = app.listen(PORT, HOST, () => {
      const addr = server.address();
      const boundPort = typeof addr === 'object' && addr ? addr.port : PORT;
      console.log(`SchoolBell server running at http://${HOST}:${boundPort}`);
      resolve({
        port: boundPort,
        close: () =>
          new Promise<void>((resClose) => {
            server.close(() => {
              schoolDb.close();
              resClose();
            });
          }),
      });
    });
    server.on('error', reject);
  });
}

if (process.env.SCHOOLBELL_NO_AUTO_START !== '1') {
  startServer().catch((err) => {
    console.error('Failed to start SchoolBell server:', err);
    process.exit(1);
  });
}
