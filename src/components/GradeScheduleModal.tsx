import React from 'react';
import {
  GradeDefinition,
  ScheduleSlot,
  SchoolSettings,
  SubjectDefinition,
} from '../shared/types';
import { Action3DIcon } from './threeD/Action3DIcon';
import { Subject3DIcon } from './threeD/Subject3DIcon';

interface GradeScheduleModalProps {
  grade: GradeDefinition;
  schedules: ScheduleSlot[];
  subjects: SubjectDefinition[];
  settings: SchoolSettings;
  onClose: () => void;
  onOpenEditor: (gradeId: GradeDefinition['id']) => void;
}

export const GradeScheduleModal: React.FC<GradeScheduleModalProps> = React.memo(({
  grade,
  schedules,
  subjects,
  settings,
  onClose,
  onOpenEditor,
}) => {
  const { slotByCell, displayPeriods, subjectMap } = React.useMemo(() => {
    const sMap = new Map(subjects.map((s) => [s.id, s]));
    const cellMap = new Map<string, ScheduleSlot>();
    const periodSet = new Set<number>();

    for (const s of schedules) {
      if (s.gradeId === grade.id) {
        cellMap.set(`${s.dayName}|${s.periodNumber}`, s);
        periodSet.add(s.periodNumber);
      }
    }

    const sortedPeriods = Array.from(periodSet).sort((a, b) => a - b);
    return {
      slotByCell: cellMap,
      displayPeriods: sortedPeriods.length > 0 ? sortedPeriods : [1, 2, 3, 4, 5, 6, 7],
      subjectMap: sMap,
    };
  }, [grade.id, schedules, subjects]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/82 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`جدول ${grade.name}`}
    >
      <div className="royal-glass-panel rounded-3xl w-full max-w-5xl max-h-[88vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-300/35 bg-slate-950/45">
          <div className="flex items-center gap-3">
            <Action3DIcon name="calendar" className="w-7 h-7" />
            <div>
              <h3 className="text-xl font-black metallic-gold-text">
                البرنامج الأسبوعي – {grade.name}
              </h3>
              <p className="text-xs text-sky-200">
                اضغط على تعديل الجدول لتحديث الحصص أو المعلمين لهذا الصف
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenEditor(grade.id)}
              className="gold-plaque-3d rounded-xl px-4 py-1.5 text-sm font-black text-slate-950 cursor-pointer hover:brightness-105"
            >
              تعديل جدول الصف
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق نافذة جدول الصف"
              className="rounded-xl p-1.5 bg-slate-900/80 border border-amber-300/40 text-white hover:bg-red-600/80 cursor-pointer"
            >
              <Action3DIcon name="close" className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="overflow-auto p-5">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-slate-950/70 text-amber-300">
                <th className="p-2.5 border border-sky-300/20 text-center">
                  الحصة
                </th>
                {settings.schoolDays.map((day) => (
                  <th
                    key={day}
                    className="p-2.5 border border-sky-300/20 text-center font-extrabold"
                  >
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayPeriods.map((pNum) => (
                <tr key={pNum} className="hover:bg-sky-900/25">
                  <td className="p-2.5 border border-sky-300/20 text-center font-black text-amber-200 bg-slate-950/40">
                    الحصة {pNum}
                  </td>
                  {settings.schoolDays.map((day) => {
                    const slot = slotByCell.get(`${day}|${pNum}`);
                    const subj = slot ? subjectMap.get(slot.subjectId) : undefined;
                    return (
                      <td
                        key={day}
                        className="p-2 border border-sky-300/20 text-center align-middle"
                      >
                        {slot && subj ? (
                          <div className="flex flex-col items-center gap-1">
                            <Subject3DIcon
                              iconKey={subj.iconKey}
                              className="w-8 h-8"
                            />
                            <span className="font-bold text-white text-xs">
                              {subj.name}
                            </span>
                            <span className="text-[11px] text-sky-200">
                              {slot.teacher}
                            </span>
                            <span
                              dir="ltr"
                              className="font-digits text-[11px] text-amber-300"
                            >
                              {slot.startTime} - {slot.endTime}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
});
