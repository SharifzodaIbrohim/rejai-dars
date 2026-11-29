import {
  DAYS,
  PERIODS,
  type Lesson,
  type Load,
  type Teacher,
} from "./model";

export type PlaceResult = {
  lessons: Lesson[];
  missed: number;
};

function mix(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function occupied(
  lessons: Lesson[],
  teacherId: string,
  grade: number,
  section: string,
  day: number,
  period: number,
): boolean {
  return lessons.some(
    (lesson) =>
      lesson.day === day &&
      lesson.period === period &&
      (lesson.teacherId === teacherId ||
        (lesson.grade === grade && lesson.section === section)),
  );
}

function pickSlot(
  teacherId: string,
  load: Load,
  bag: Lesson[],
  strict: boolean,
): { day: number; period: number } | null {
  const cap = load.hours > DAYS.length ? 2 : 1;
  let best: { day: number; period: number; score: number } | null = null;

  for (const day of DAYS) {
    const sameDay = bag.filter(
      (lesson) =>
        lesson.teacherId === teacherId &&
        lesson.grade === load.grade &&
        lesson.section === load.section &&
        lesson.day === day.id,
    ).length;
    if (strict && sameDay >= cap) continue;

    for (const period of PERIODS) {
      if (occupied(bag, teacherId, load.grade, load.section, day.id, period.n)) {
        continue;
      }
      const teacherDay = bag.filter(
        (lesson) => lesson.teacherId === teacherId && lesson.day === day.id,
      ).length;
      const score =
        300 -
        sameDay * 80 -
        teacherDay * 7 -
        Math.abs(period.n - 3) * 3 +
        (mix(`${teacherId}:${load.grade}${load.section}:${day.id}:${period.n}`) % 9) /
          10;
      if (!best || score > best.score) {
        best = { day: day.id, period: period.n, score };
      }
    }
  }

  return best ? { day: best.day, period: best.period } : null;
}

export function placeLoads(
  teacher: Pick<Teacher, "id" | "subject" | "room">,
  loads: Load[],
  existing: Lesson[],
): PlaceResult {
  const bag = [...existing];
  let missed = 0;

  for (const load of loads) {
    const hours = Math.max(0, Math.round(load.hours));
    for (let index = 0; index < hours; index += 1) {
      const slot =
        pickSlot(teacher.id, load, bag, true) ??
        pickSlot(teacher.id, load, bag, false);
      if (!slot) {
        missed += 1;
        continue;
      }
      bag.push({
        id: `${teacher.id}-${load.grade}${load.section}-${slot.day}${slot.period}-${index}`,
        teacherId: teacher.id,
        day: slot.day,
        period: slot.period,
        grade: load.grade,
        section: load.section,
        subject: teacher.subject,
        room: teacher.room,
      });
    }
  }

  return {
    lessons: bag.slice(existing.length),
    missed,
  };
}

export function canMove(
  lessons: Lesson[],
  lesson: Lesson,
  day: number,
  period: number,
): boolean {
  if (lesson.day === day && lesson.period === period) return true;
  return !lessons.some(
    (item) =>
      item.id !== lesson.id &&
      item.day === day &&
      item.period === period &&
      (item.teacherId === lesson.teacherId ||
        (item.grade === lesson.grade && item.section === lesson.section)),
  );
}

type Draft = {
  id: string;
  code: string;
  name: string;
  subjectId: string;
  subject: string;
  room: string;
  loads: Load[];
};

const SEED_DRAFTS: Draft[] = [
  {
    id: "seed-nigora",
    code: "RD-2026-0001",
    name: "Раҳимова Нигора",
    subjectId: "geo",
    subject: "География",
    room: "14",
    loads: [
      { grade: 6, section: "А", hours: 2 },
      { grade: 7, section: "А", hours: 2 },
      { grade: 8, section: "А", hours: 2 },
      { grade: 9, section: "А", hours: 2 },
      { grade: 10, section: "А", hours: 1 },
      { grade: 11, section: "А", hours: 1 },
    ],
  },
  {
    id: "seed-farhod",
    code: "RD-2026-0002",
    name: "Қаюмов Фарҳод",
    subjectId: "math",
    subject: "Математика",
    room: "21",
    loads: [
      { grade: 7, section: "Б", hours: 5 },
      { grade: 8, section: "Б", hours: 4 },
      { grade: 9, section: "Б", hours: 4 },
    ],
  },
  {
    id: "seed-madina",
    code: "RD-2026-0003",
    name: "Саидова Мадина",
    subjectId: "tajik",
    subject: "Забони тоҷикӣ",
    room: "8",
    loads: [
      { grade: 5, section: "А", hours: 4 },
      { grade: 6, section: "Б", hours: 3 },
      { grade: 8, section: "А", hours: 3 },
    ],
  },
  {
    id: "seed-akmal",
    code: "RD-2026-0004",
    name: "Юсупов Аҳмад",
    subjectId: "hist-tj",
    subject: "Таърихи халқи тоҷик",
    room: "16",
    loads: [
      { grade: 5, section: "Б", hours: 2 },
      { grade: 9, section: "А", hours: 2 },
      { grade: 10, section: "Б", hours: 2 },
      { grade: 11, section: "Б", hours: 2 },
    ],
  },
];

export function buildSeed(createdAt = "2026-09-01T08:00:00.000Z"): {
  teachers: Teacher[];
  lessons: Lesson[];
  missed: number;
} {
  const teachers: Teacher[] = [];
  let lessons: Lesson[] = [];
  let missed = 0;

  for (const draft of SEED_DRAFTS) {
    const teacher: Teacher = { ...draft, createdAt };
    const placed = placeLoads(teacher, teacher.loads, lessons);
    teachers.push(teacher);
    lessons = lessons.concat(placed.lessons);
    missed += placed.missed;
  }

  return { teachers, lessons, missed };
}

export function nextCode(teachers: Teacher[], year = 2026): string {
  const used = new Set(teachers.map((teacher) => teacher.code));
  let n = teachers.length + 1;
  let code = `RD-${year}-${String(n).padStart(4, "0")}`;
  while (used.has(code)) {
    n += 1;
    code = `RD-${year}-${String(n).padStart(4, "0")}`;
  }
  return code;
}
