export const DAYS = [
  { id: 0, short: "Дш", name: "Душанбе" },
  { id: 1, short: "Сш", name: "Сешанбе" },
  { id: 2, short: "Чш", name: "Чоршанбе" },
  { id: 3, short: "Пш", name: "Панҷшанбе" },
  { id: 4, short: "Ҷм", name: "Ҷумъа" },
  { id: 5, short: "Шб", name: "Шанбе" },
] as const;

export const PERIODS = [
  { n: 1, start: "08:00", end: "08:45" },
  { n: 2, start: "08:55", end: "09:40" },
  { n: 3, start: "10:00", end: "10:45" },
  { n: 4, start: "10:55", end: "11:40" },
  { n: 5, start: "11:50", end: "12:35" },
  { n: 6, start: "12:45", end: "13:30" },
  { n: 7, start: "13:40", end: "14:25" },
] as const;

export const SECTIONS = ["А", "Б", "В", "Г"] as const;

export const GRADES = [5, 6, 7, 8, 9, 10, 11] as const;

export type Load = {
  grade: number;
  section: string;
  hours: number;
};

export type SubjectDef = {
  id: string;
  name: string;
  room: string;
  loads: Load[];
};

export type School = {
  name: string;
  year: string;
};

export type Teacher = {
  id: string;
  code: string;
  name: string;
  subjectId: string;
  subject: string;
  room: string;
  loads: Load[];
  createdAt: string;
};

export type Lesson = {
  id: string;
  teacherId: string;
  day: number;
  period: number;
  grade: number;
  section: string;
  subject: string;
  room: string;
};

export const SUBJECTS: SubjectDef[] = [
  {
    id: "geo",
    name: "География",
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
    id: "math",
    name: "Математика",
    room: "21",
    loads: [
      { grade: 7, section: "А", hours: 5 },
      { grade: 8, section: "Б", hours: 4 },
      { grade: 9, section: "А", hours: 4 },
    ],
  },
  {
    id: "tajik",
    name: "Забони тоҷикӣ",
    room: "8",
    loads: [
      { grade: 5, section: "А", hours: 4 },
      { grade: 6, section: "А", hours: 3 },
      { grade: 7, section: "Б", hours: 3 },
      { grade: 8, section: "А", hours: 3 },
    ],
  },
  {
    id: "lit",
    name: "Адабиёти тоҷик",
    room: "8",
    loads: [
      { grade: 5, section: "Б", hours: 2 },
      { grade: 6, section: "Б", hours: 2 },
      { grade: 7, section: "А", hours: 2 },
      { grade: 8, section: "Б", hours: 2 },
      { grade: 9, section: "Б", hours: 2 },
    ],
  },
  {
    id: "rus",
    name: "Забони русӣ",
    room: "6",
    loads: [
      { grade: 5, section: "А", hours: 2 },
      { grade: 6, section: "А", hours: 2 },
      { grade: 7, section: "А", hours: 2 },
      { grade: 8, section: "А", hours: 2 },
      { grade: 9, section: "А", hours: 1 },
    ],
  },
  {
    id: "eng",
    name: "Забони англисӣ",
    room: "11",
    loads: [
      { grade: 5, section: "Б", hours: 3 },
      { grade: 6, section: "Б", hours: 3 },
      { grade: 7, section: "Б", hours: 2 },
      { grade: 8, section: "Б", hours: 2 },
      { grade: 10, section: "А", hours: 2 },
    ],
  },
  {
    id: "hist-tj",
    name: "Таърихи халқи тоҷик",
    room: "16",
    loads: [
      { grade: 5, section: "А", hours: 2 },
      { grade: 6, section: "Б", hours: 2 },
      { grade: 9, section: "А", hours: 2 },
      { grade: 10, section: "А", hours: 2 },
      { grade: 11, section: "А", hours: 2 },
    ],
  },
  {
    id: "hist",
    name: "Таърихи умумӣ",
    room: "16",
    loads: [
      { grade: 6, section: "А", hours: 2 },
      { grade: 7, section: "А", hours: 2 },
      { grade: 8, section: "А", hours: 2 },
      { grade: 9, section: "Б", hours: 2 },
    ],
  },
  {
    id: "phys",
    name: "Физика",
    room: "23",
    loads: [
      { grade: 7, section: "А", hours: 2 },
      { grade: 8, section: "А", hours: 2 },
      { grade: 9, section: "А", hours: 2 },
      { grade: 10, section: "Б", hours: 3 },
      { grade: 11, section: "А", hours: 3 },
    ],
  },
  {
    id: "chem",
    name: "Химия",
    room: "19",
    loads: [
      { grade: 7, section: "Б", hours: 2 },
      { grade: 8, section: "Б", hours: 2 },
      { grade: 9, section: "А", hours: 2 },
      { grade: 10, section: "А", hours: 2 },
      { grade: 11, section: "Б", hours: 2 },
    ],
  },
  {
    id: "bio",
    name: "Биология",
    room: "18",
    loads: [
      { grade: 6, section: "А", hours: 2 },
      { grade: 7, section: "А", hours: 2 },
      { grade: 8, section: "Б", hours: 2 },
      { grade: 9, section: "Б", hours: 2 },
      { grade: 10, section: "Б", hours: 1 },
      { grade: 11, section: "А", hours: 1 },
    ],
  },
  {
    id: "info",
    name: "Информатика",
    room: "30",
    loads: [
      { grade: 7, section: "А", hours: 1 },
      { grade: 8, section: "А", hours: 1 },
      { grade: 9, section: "А", hours: 1 },
      { grade: 10, section: "А", hours: 2 },
      { grade: 11, section: "А", hours: 2 },
    ],
  },
  {
    id: "soc",
    name: "Ҷомеашиносӣ",
    room: "15",
    loads: [
      { grade: 9, section: "А", hours: 1 },
      { grade: 10, section: "А", hours: 2 },
      { grade: 11, section: "А", hours: 2 },
      { grade: 11, section: "Б", hours: 2 },
    ],
  },
  {
    id: "pe",
    name: "Тарбияи ҷисмонӣ",
    room: "варзиш",
    loads: [
      { grade: 5, section: "А", hours: 2 },
      { grade: 6, section: "А", hours: 2 },
      { grade: 7, section: "А", hours: 2 },
      { grade: 8, section: "А", hours: 2 },
      { grade: 9, section: "А", hours: 2 },
    ],
  },
  {
    id: "tech",
    name: "Технология",
    room: "устохона",
    loads: [
      { grade: 5, section: "А", hours: 1 },
      { grade: 6, section: "Б", hours: 1 },
      { grade: 7, section: "А", hours: 1 },
      { grade: 8, section: "Б", hours: 1 },
      { grade: 9, section: "А", hours: 1 },
    ],
  },
  {
    id: "art",
    name: "Санъат",
    room: "4",
    loads: [
      { grade: 5, section: "А", hours: 1 },
      { grade: 5, section: "Б", hours: 1 },
      { grade: 6, section: "А", hours: 1 },
      { grade: 6, section: "Б", hours: 1 },
      { grade: 7, section: "А", hours: 1 },
    ],
  },
];

export function classKey(grade: number, section: string): string {
  return `${grade}${section}`;
}

export function subjectById(id: string): SubjectDef {
  return SUBJECTS.find((item) => item.id === id) ?? SUBJECTS[0];
}

export function hoursOf(loads: Load[]): number {
  return loads.reduce((sum, load) => sum + Math.max(0, load.hours), 0);
}

export function todayIndex(date = new Date()): number | null {
  const day = date.getDay();
  if (day === 0) return null;
  return day - 1;
}

export const DEFAULT_SCHOOL: School = {
  name: "Муассисаи таҳсилоти миёнаи умумии №1",
  year: "2026–2027",
};
