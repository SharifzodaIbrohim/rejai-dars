import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  displayName,
  nextNumber,
  SCHOOL_SEED,
  seedBoard,
  splitLegacyName,
  stamp,
  validateTeacher,
  type BoardState,
  type RosterTeacher,
  type SchoolInfo,
  type Teacher,
  type TeacherDraft,
} from "./board";

export type Role = "director" | "deputy" | "teacher";

export type Session = {
  role: Role;
  teacherNo: number | null;
};

type ScheduleState = BoardState & {
  session: Session;
  setSchool: (patch: Partial<SchoolInfo>) => void;
  enter: (role: Role, teacherNo?: number | null) => void;
  stampCell: (board: "main" | "extra", day: number, period: number, classIndex: number, pen: string) => void;
  saveTeacher: (draft: TeacherDraft) => string | null;
  removeTeacher: (no: number) => void;
  renameExtra: (no: number, name: string) => void;
  addExtra: (name: string) => void;
  resetDemo: () => void;
  importSnapshot: (data: unknown) => boolean;
};

const seed = seedBoard();
const emptySession: Session = { role: "director", teacherNo: null };

function isRecord(data: unknown): data is Record<string, unknown> {
  return !!data && typeof data === "object";
}

function asTeacher(row: unknown): Teacher | null {
  if (!isRecord(row) || !Number.isFinite(Number(row.no))) return null;
  const no = Number(row.no);
  if (typeof row.lastName === "string" || typeof row.firstName === "string") {
    return {
      id: typeof row.id === "string" ? row.id : `t-${no}`,
      no,
      firstName: String(row.firstName ?? ""),
      lastName: String(row.lastName ?? ""),
      subject: String(row.subject ?? ""),
      weeklyHours: Number(row.weeklyHours) || 0,
      homeroomClass: String(row.homeroomClass ?? ""),
      photo: typeof row.photo === "string" ? row.photo : "",
    };
  }
  if (typeof row.name === "string") {
    return {
      id: `t-${no}`,
      no,
      ...splitLegacyName(row.name),
      subject: "",
      weeklyHours: 0,
      homeroomClass: "",
      photo: "",
    };
  }
  return null;
}

function asExtra(row: unknown): RosterTeacher | null {
  if (!isRecord(row) || !Number.isFinite(Number(row.no))) return null;
  return { no: Number(row.no), name: String(row.name ?? "") };
}

function asSchool(value: unknown): SchoolInfo {
  if (!isRecord(value)) return { ...SCHOOL_SEED };
  return {
    name: String(value.name || SCHOOL_SEED.name),
    district: String(value.district || SCHOOL_SEED.district),
    year: String(value.year || SCHOOL_SEED.year),
    director: String(value.director || SCHOOL_SEED.director),
    deputy: String(value.deputy || SCHOOL_SEED.deputy),
    baseSomoni: Number(value.baseSomoni) > 0 ? Number(value.baseSomoni) : SCHOOL_SEED.baseSomoni,
    rateHours: Number(value.rateHours) > 0 ? Number(value.rateHours) : SCHOOL_SEED.rateHours,
    homeroomPercent: Number.isFinite(Number(value.homeroomPercent))
      ? Number(value.homeroomPercent)
      : SCHOOL_SEED.homeroomPercent,
  };
}

export const useSchedule = create<ScheduleState>()(
  persist(
    (set, get) => ({
      ...seed,
      session: emptySession,
      setSchool: (patch) => set((state) => ({ school: { ...state.school, ...patch } })),
      enter: (role, teacherNo = null) => set({ session: { role, teacherNo } }),
      stampCell: (board, day, period, classIndex, pen) =>
        set((state) => {
          const key = `${board}:${day}:${period}:${classIndex}`;
          const next = stamp(state.cells[key] ?? "", pen);
          const cells = { ...state.cells };
          if (next) cells[key] = next;
          else delete cells[key];
          return { cells };
        }),
      saveTeacher: (draft) => {
        const error = validateTeacher(draft);
        if (error) return error;
        const state = get();
        const next: Teacher = {
          id: draft.id || `t-${nextNumber(state.teachers)}`,
          no: state.teachers.find((teacher) => teacher.id === draft.id)?.no ?? nextNumber(state.teachers),
          firstName: draft.firstName.trim(),
          lastName: draft.lastName.trim(),
          subject: draft.subject.trim(),
          weeklyHours: draft.weeklyHours,
          homeroomClass: draft.homeroomClass,
          photo: draft.photo,
        };
        const homeroomTaken = state.teachers.some(
          (teacher) => teacher.homeroomClass && teacher.homeroomClass === next.homeroomClass && teacher.id !== next.id,
        );
        if (homeroomTaken) return `Синфи ${next.homeroomClass} аллакай роҳбар дорад.`;
        set({
          teachers: [...state.teachers.filter((teacher) => teacher.id !== next.id), next].sort((a, b) => a.no - b.no),
        });
        return null;
      },
      removeTeacher: (no) =>
        set((state) => {
          const token = String(no);
          const cells = { ...state.cells };
          for (const [key, value] of Object.entries(cells)) {
            if (!key.startsWith("main:")) continue;
            const parts = value.split("/").filter((part) => part !== token);
            if (parts.length === value.split("/").length) continue;
            if (parts.length) cells[key] = parts.join("/");
            else delete cells[key];
          }
          return { teachers: state.teachers.filter((teacher) => teacher.no !== no), cells };
        }),
      renameExtra: (no, name) =>
        set((state) => ({
          extraTeachers: state.extraTeachers.map((teacher) =>
            teacher.no === no ? { ...teacher, name: name.trim() } : teacher,
          ),
        })),
      addExtra: (name) =>
        set((state) => {
          const trimmed = name.trim();
          if (trimmed.length < 2) return state;
          const teacher = { no: nextNumber(state.extraTeachers), name: trimmed };
          return { extraTeachers: [...state.extraTeachers, teacher].sort((a, b) => a.no - b.no) };
        }),
      resetDemo: () => set({ ...seedBoard(), session: get().session }),
      importSnapshot: (data) => {
        if (!isRecord(data) || !Array.isArray(data.teachers) || !isRecord(data.cells)) return false;
        const teachers = data.teachers.map(asTeacher).filter((teacher): teacher is Teacher => !!teacher);
        if (!teachers.length) return false;
        const extraTeachers = Array.isArray(data.extraTeachers)
          ? data.extraTeachers.map(asExtra).filter((teacher): teacher is RosterTeacher => !!teacher)
          : get().extraTeachers;
        const cells: Record<string, string> = {};
        for (const [key, value] of Object.entries(data.cells)) {
          if (typeof value === "string") cells[key] = value;
        }
        set({ school: asSchool(data.school), teachers, extraTeachers, cells });
        return true;
      },
    }),
    {
      name: "rejai-dars-v4",
      skipHydration: true,
      partialize: (state) => ({
        school: state.school,
        teachers: state.teachers,
        extraTeachers: state.extraTeachers,
        cells: state.cells,
        session: state.session,
      }),
    },
  ),
);

export function teacherByNo(teachers: Teacher[], no: number): Teacher | undefined {
  return teachers.find((teacher) => teacher.no === no);
}

export { displayName };
