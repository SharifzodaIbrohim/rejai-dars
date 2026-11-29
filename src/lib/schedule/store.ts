import { create } from "zustand";
import { persist } from "zustand/middleware";
import { buildSeed, canMove, nextCode, placeLoads } from "./engine";
import {
  DEFAULT_SCHOOL,
  hoursOf,
  type Lesson,
  type Load,
  type School,
  type Teacher,
} from "./model";

const seed = buildSeed();

export type RegisterInput = {
  name: string;
  subjectId: string;
  subject: string;
  room: string;
  loads: Load[];
};

type Snapshot = {
  school: School;
  teachers: Teacher[];
  lessons: Lesson[];
};

type ScheduleState = Snapshot & {
  setSchool: (patch: Partial<School>) => void;
  register: (input: RegisterInput) => { teacher: Teacher; missed: number };
  removeTeacher: (id: string) => void;
  rebuildTeacher: (id: string) => number;
  moveLesson: (id: string, day: number, period: number) => boolean;
  resetDemo: () => void;
  importSnapshot: (data: unknown) => boolean;
};

function cleanLoads(loads: Load[]): Load[] {
  return loads
    .map((load) => ({
      grade: Number(load.grade),
      section: String(load.section || "А").slice(0, 2),
      hours: Math.min(8, Math.max(0, Math.round(Number(load.hours)))),
    }))
    .filter((load) => load.grade >= 1 && load.grade <= 11 && load.hours > 0);
}

function isSnapshot(data: unknown): data is Snapshot {
  if (!data || typeof data !== "object") return false;
  const value = data as Snapshot;
  return Array.isArray(value.teachers) && Array.isArray(value.lessons) && !!value.school;
}

export const useSchedule = create<ScheduleState>()(
  persist(
    (set, get) => ({
      school: DEFAULT_SCHOOL,
      teachers: seed.teachers,
      lessons: seed.lessons,
      setSchool: (patch) =>
        set((state) => ({ school: { ...state.school, ...patch } })),
      register: (input) => {
        const loads = cleanLoads(input.loads);
        const teacher: Teacher = {
          id: crypto.randomUUID(),
          code: nextCode(get().teachers),
          name: input.name.trim(),
          subjectId: input.subjectId,
          subject: input.subject,
          room: input.room.trim() || "—",
          loads,
          createdAt: new Date().toISOString(),
        };
        const placed = placeLoads(teacher, loads, get().lessons);
        set((state) => ({
          teachers: [...state.teachers, teacher],
          lessons: [...state.lessons, ...placed.lessons],
        }));
        return { teacher, missed: placed.missed };
      },
      removeTeacher: (id) =>
        set((state) => ({
          teachers: state.teachers.filter((teacher) => teacher.id !== id),
          lessons: state.lessons.filter((lesson) => lesson.teacherId !== id),
        })),
      rebuildTeacher: (id) => {
        const teacher = get().teachers.find((item) => item.id === id);
        if (!teacher) return 0;
        const others = get().lessons.filter((lesson) => lesson.teacherId !== id);
        const placed = placeLoads(teacher, teacher.loads, others);
        set({ lessons: [...others, ...placed.lessons] });
        return placed.missed;
      },
      moveLesson: (id, day, period) => {
        const lesson = get().lessons.find((item) => item.id === id);
        if (!lesson || !canMove(get().lessons, lesson, day, period)) return false;
        set((state) => ({
          lessons: state.lessons.map((item) =>
            item.id === id ? { ...item, day, period } : item,
          ),
        }));
        return true;
      },
      resetDemo: () => {
        const fresh = buildSeed();
        set({
          school: DEFAULT_SCHOOL,
          teachers: fresh.teachers,
          lessons: fresh.lessons,
        });
      },
      importSnapshot: (data) => {
        if (!isSnapshot(data)) return false;
        const school = {
          name: String(data.school.name || DEFAULT_SCHOOL.name),
          year: String(data.school.year || DEFAULT_SCHOOL.year),
        };
        const teachers = data.teachers.filter(
          (teacher) => teacher && typeof teacher.name === "string" && teacher.id,
        );
        const lessons = data.lessons.filter(
          (lesson) => lesson && lesson.teacherId && lesson.subject,
        );
        set({ school, teachers, lessons });
        return true;
      },
    }),
    {
      name: "rejai-dars-v1",
      skipHydration: true,
      partialize: (state) => ({
        school: state.school,
        teachers: state.teachers,
        lessons: state.lessons,
      }),
    },
  ),
);

export function teacherHours(teacher: Teacher): number {
  return hoursOf(teacher.loads);
}
