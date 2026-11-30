export const BOARDS = [
  { id: "main", title: "Ҷадвали дарсӣ" },
  { id: "extra", title: "Дарсҳои иловагӣ" },
] as const;

export type BoardId = (typeof BOARDS)[number]["id"];

export const CLASSES = [
  "5А", "5Б", "6А", "6Б", "7А", "7Б", "8А", "8Б", "9А", "9Б", "10А", "10Б", "11А", "11Б",
] as const;

export const DAY_BAND = [
  "bg-band-mon",
  "bg-band-tue",
  "bg-band-wed",
  "bg-band-thu",
  "bg-band-fri",
  "bg-band-sat",
] as const;

export const PERIOD_COUNT = 6;

export type RosterTeacher = {
  no: number;
  name: string;
};

export type Teacher = {
  id: string;
  no: number;
  firstName: string;
  lastName: string;
  subject: string;
  weeklyHours: number;
  homeroomClass: string;
  photo: string;
};

export const PAY_DEFAULTS = {
  baseSomoni: 2460,
  rateHours: 18,
  homeroomPercent: 15,
};

export const LYCEUM = {
  name: "Литсейи тамоюли технологии шаҳри Бохтар ба номи Назир Назримадов",
  year: "2026–2027",
  director: "Назарзода М. М.",
  deputy: "Қарлуғов М",
};

export const ROSTER: RosterTeacher[] = [
  { no: 1, name: "Назарзода М." },
  { no: 2, name: "Қарлуғов М" },
  { no: 3, name: "Юлдошев Х" },
  { no: 4, name: "Бегмуродова М" },
  { no: 5, name: "Нуралиева Г" },
  { no: 6, name: "Раҳматов У" },
  { no: 7, name: "Нурзода Д" },
  { no: 8, name: "Худоева Г" },
  { no: 9, name: "Раҷабова Ш" },
  { no: 10, name: "Алиев С" },
  { no: 11, name: "Холмирзоева М" },
  { no: 12, name: "" },
  { no: 14, name: "Боронова М" },
  { no: 15, name: "Фозилова М" },
  { no: 16, name: "Мирзобоева Ф" },
  { no: 17, name: "Ализода С" },
  { no: 18, name: "Заифи Ғ" },
  { no: 19, name: "Давлатов С" },
  { no: 20, name: "Максудов Т" },
  { no: 21, name: "Раҳимзода Ф" },
  { no: 22, name: "Муродова Д" },
  { no: 23, name: "Элзода Н" },
  { no: 24, name: "Раҳимова Қ" },
  { no: 25, name: "Одинаева З" },
  { no: 26, name: "Камолов С" },
  { no: 27, name: "Маҳмадов С" },
  { no: 28, name: "Маҳмадиев Ф" },
];

/** Extra-sheet numbering is its own list — not the main chart's numbers. */
export const EXTRA_ROSTER: RosterTeacher[] = [
  { no: 1, name: "Қарлуғов М" },
  { no: 2, name: "Юлдошев Х" },
  { no: 3, name: "Бегмуродова М" },
  { no: 4, name: "Нуралиева Г" },
  { no: 5, name: "Нурзода Д" },
  { no: 6, name: "Худоева Г" },
  { no: 7, name: "Раҷабова Ш" },
  { no: 8, name: "Алиев С" },
  { no: 9, name: "Холмирзоева М" },
  { no: 10, name: "Боронова М" },
  { no: 11, name: "Фозилова М" },
  { no: 12, name: "Мирзобоева Ф" },
  { no: 13, name: "Ализода С" },
  { no: 14, name: "Зарифи Ғ" },
  { no: 15, name: "Давлатов С" },
  { no: 16, name: "Максудов Т" },
  { no: 17, name: "Раҳимзода Ф" },
  { no: 18, name: "Муродова Д" },
  { no: 19, name: "Элзода Н" },
  { no: 20, name: "Одинаева З" },
  { no: 21, name: "Маҳмадов С" },
  { no: 22, name: "Маҳмадиев Ф" },
  { no: 23, name: "" },
];

/** 6 days × 6 periods × 14 classes. Read from the lyceum wall chart. */
const MAIN_GRID: string[][][] = [
  [
    ["9", "26", "8", "19", "18", "7", "21", "3", "20", "10/12", "6", "25", "14/15", "22/23"],
    ["21", "18", "19", "24", "8", "28", "3", "10/12", "26", "25", "20", "14/15", "22/23", "7"],
    ["18", "9", "15/16", "10/12", "26", "19", "1", "28", "25", "3", "4", "22/23", "6", "21"],
    ["10/11", "21", "28", "22/23", "19", "8", "18", "25", "27", "20", "14/15", "26", "25", "6"],
    ["25", "", "18", "2", "28", "10/12", "26", "7", "14/15", "8", "22/23", "6", "21", "4"],
    ["", "", "", "", "", "", "6/24", "5", "28", "18", "26", "2", "27", "3"],
  ],
  [
    ["26", "9", "25", "18", "19", "1", "21", "СТ", "10/12", "20", "28", "27", "22/23", "14/15"],
    ["21", "24", "8", "19", "1", "14/15", "5", "25", "9", "10/12", "20", "4", "3", "22/23"],
    ["9", "16/17", "26", "6/24", "28", "8", "1", "21", "20", "18", "7", "22/23", "27", "25"],
    ["24", "21", "19", "14/15", "26", "25", "28", "10/12", "18", "8", "22/23", "20", "4", "27"],
    ["22/23", "18", "", "", "10/12", "19", "7", "14/15", "27", "28", "4", "25", "21", "26"],
    ["", "", "", "", "", "", "22/23", "", "18", "27", "3", "28", "4", ""],
  ],
  [
    ["18", "2", "19", "8", "24", "25", "10/12", "1", "28", "14/15", "20", "27", "22/23", "21"],
    ["21", "10/11", "15/16", "19", "8", "1", "26", "18", "25", "20", "4", "22/23", "27", "28"],
    ["6/24", "9", "10/12", "26", "1", "14/15", "21", "3", "20", "18", "2", "7", "28", "22/23"],
    ["9", "21", "8", "18", "19", "10/12", "3", "5", "26", "6/24", "22/23", "14/15", "25", "27"],
    ["СТ", "", "2", "25", "18", "18", "5", "22/23", "14/15", "28", "27", "26", "21", "3"],
    ["22/23", "", "26", "", "", "28", "", "21", "", "8", "10/12", "20", "2", "25"],
  ],
  [
    ["26", "25", "24", "19", "10/12", "8", "28", "5", "18", "3", "27", "22/23", "14/15", "21"],
    ["2", "21", "8", "10/12", "14/15", "19", "25", "26", "9", "18", "20", "6/24", "22/23", "27"],
    ["25", "9", "19", "28", "1", "26", "21", "6/24", "20", "27", "22/23", "4", "3", "14/15"],
    ["21", "16/17", "25", "8", "СТ", "24", "28", "1", "3", "22/23", "10/12", "20", "4", "26"],
    ["", "22/23", "10/12", "25", "19", "7", "14/15", "28", "27", "20", "26", "3", "21", "2"],
    ["", "", "", "", "8", "28", "18", "", "10/12", "", "3", "20", "27", "22/23"],
  ],
  [
    ["9", "26", "6/24", "8", "19", "28", "10/12", "21", "18", "14/15", "22/23", "27", "7", "25"],
    ["21", "18", "19", "28", "6/24", "26", "25", "5", "3", "27", "14/15", "10/12", "22/23", "4"],
    ["16/17", "6/24", "28", "22/23", "25", "8", "1", "28", "20", "26", "3", "", "22/23", "4"],
    ["10/11", "21", "22/23", "19", "14/15", "6/24", "СТ", "1", "18", "8", "25", "20", "26", "27"],
    ["22/23", "25", "", "14/15", "28", "СТ", "5", "18", "9", "20", "6/24", "3", "21", "10/12"],
    ["", "", "26", "", "", "22/23", "", "", "СТ", "", "20", "28", "4", "3"],
  ],
  [
    ["9", "10/11", "19", "8", "28", "1", "14/15", "26", "18", "25", "27", "22/23", "3", "21"],
    ["16/17", "9", "22/23", "19", "25", "8", "5", "21", "6/24", "27", "2", "10/12", "26", "28"],
    ["21", "СТ", "СТ", "СТ", "8", "19", "7", "14/15", "22/23", "26", "3", "2", "25", "10/12"],
    ["", "21", "", "", "22/23", "", "", "", "", "", "", "", "", ""],
    ["", "", "", "", "", "", "", "", "9", "СТ", "25", "27", "10/12", "СТ"],
    ["", "", "", "", "", "", "", "", "", "", "СТ", "СТ", "СТ", "22/23"],
  ],
];

const blank = () => Array.from({ length: CLASSES.length }, () => "");
const mahfil = () => Array.from({ length: CLASSES.length }, () => "МАҲФИЛ");

/** Additional-lessons sheet. Numbers belong to EXTRA_ROSTER, not ROSTER. */
const EXTRA_GRID: string[][][] = [
  [
    ["17", "20", "8", "14", "18", "19", "5", "2", "23", "6", "1", "16", "3", "21"],
    ["20", "17", "11", "15", "14", "22", "18", "19", "21", "23", "16", "2", "1", "3"],
    blank(),
    blank(),
    blank(),
    ["18", "14", "20", "19", "8", "11", "17", "22", "10", "16", "2", "1", "21", ""],
  ],
  [
    ["18", "14", "20", "19", "8", "22", "17", "14", "10", "", "", "", "", ""],
    ["7", "19", "18", "20", "15", "8", "14", "10", "21", "3", "", "", "", ""],
    blank(),
    blank(),
    blank(),
    blank(),
  ],
  [
    ["14", "12", "15", "11", "20", "6", "5", "4", "16", "2", "8", "10", "17", "19"],
    ["12", "9", "14", "15", "22", "20", "4", "5", "7", "19", "10", "8", "18", "2"],
    blank(),
    blank(),
    blank(),
    blank(),
  ],
  [
    ["12", "7", "15", "22", "11", "5", "2", "4", "18", "21", "3", "21", "10", "1"],
    ["9", "12", "22", "8", "6", "15", "4", "5", "2", "14", "18", "19", "23", "17"],
    blank(),
    blank(),
    blank(),
    blank(),
  ],
  [mahfil(), mahfil(), mahfil(), mahfil(), mahfil(), mahfil()],
  [blank(), blank(), blank(), blank(), blank(), blank()],
];

export type SchoolInfo = {
  name: string;
  district: string;
  year: string;
  director: string;
  deputy: string;
  baseSomoni: number;
  rateHours: number;
  homeroomPercent: number;
};

export const SCHOOL_SEED: SchoolInfo = {
  name: LYCEUM.name,
  district: "шаҳри Бохтар",
  year: LYCEUM.year,
  director: LYCEUM.director,
  deputy: LYCEUM.deputy,
  ...PAY_DEFAULTS,
};

export type BoardState = {
  school: SchoolInfo;
  teachers: Teacher[];
  extraTeachers: RosterTeacher[];
  cells: Record<string, string>;
};

export function cellKey(board: BoardId, day: number, period: number, classIndex: number): string {
  return `${board}:${day}:${period}:${classIndex}`;
}

export function tokens(value: string): string[] {
  if (!value) return [];
  if (value === "МАҲФИЛ" || value === "СТ") return [value];
  return value.split("/").map((part) => part.trim()).filter(Boolean);
}

export function stamp(current: string, pen: string): string {
  if (pen === "ХОЛӢ") return "";
  if (pen === "СТ" || pen === "МАҲФИЛ") return current === pen ? "" : pen;
  const parts = tokens(current).filter((token) => token !== "СТ" && token !== "МАҲФИЛ");
  if (parts.includes(pen)) return parts.filter((part) => part !== pen).join("/");
  if (parts.length === 0) return pen;
  if (parts.length === 1) return `${parts[0]}/${pen}`;
  return pen;
}

export function hoursFor(no: number, cells: Record<string, string>, board: BoardId): number {
  const token = String(no);
  let count = 0;
  for (const [key, value] of Object.entries(cells)) {
    if (!key.startsWith(`${board}:`)) continue;
    if (tokens(value).includes(token)) count += 1;
  }
  return count;
}

/** Same teacher number in two classes at one bell — the cell is double-booked. */
export function clashKeys(cells: Record<string, string>, board: BoardId): Set<string> {
  const busy = new Map<string, Map<string, number>>();
  for (const [key, value] of Object.entries(cells)) {
    if (!key.startsWith(`${board}:`)) continue;
    const parts = key.split(":");
    const slot = `${parts[1]}:${parts[2]}`;
    const counts = busy.get(slot) ?? new Map<string, number>();
    for (const token of tokens(value)) {
      if (!/^\d+$/.test(token)) continue;
      counts.set(token, (counts.get(token) ?? 0) + 1);
    }
    busy.set(slot, counts);
  }
  const bad = new Set<string>();
  for (const [slot, counts] of busy) {
    for (const [token, count] of counts) {
      if (count > 1) bad.add(`${slot}:${token}`);
    }
  }
  return bad;
}

function fill(board: BoardId, grid: string[][][], into: Record<string, string>) {
  grid.forEach((day, dayIndex) => {
    day.forEach((period, periodIndex) => {
      period.forEach((value, classIndex) => {
        if (!value) return;
        into[cellKey(board, dayIndex, periodIndex + 1, classIndex)] = value;
      });
    });
  });
}

export function displayName(teacher: Pick<Teacher, "firstName" | "lastName">): string {
  return [teacher.lastName.trim(), teacher.firstName.trim()].filter(Boolean).join(" ");
}

export function splitLegacyName(name: string): { firstName: string; lastName: string } {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "", lastName: "" };
  if (parts.length === 1) return { firstName: "", lastName: parts[0] };
  return { lastName: parts[0], firstName: parts.slice(1).join(" ") };
}

export function monogram(teacher: Pick<Teacher, "firstName" | "lastName" | "no">): string {
  const source = teacher.lastName.trim() || teacher.firstName.trim();
  return source ? source.slice(0, 1) : "";
}

export type Placement = {
  day: number;
  period: number;
  classLabel: string;
  partners: string[];
};

export function placementsFor(no: number, cells: Record<string, string>, board: BoardId = "main"): Placement[] {
  const token = String(no);
  const rows: Placement[] = [];
  for (const [key, value] of Object.entries(cells)) {
    if (!key.startsWith(`${board}:`)) continue;
    const parts = tokens(value);
    if (!parts.includes(token)) continue;
    const [, day, period, classIndex] = key.split(":");
    rows.push({
      day: Number(day),
      period: Number(period),
      classLabel: CLASSES[Number(classIndex)] ?? "",
      partners: parts.filter((part) => part !== token),
    });
  }
  rows.sort((a, b) => a.day - b.day || a.period - b.period || a.classLabel.localeCompare(b.classLabel, "tg"));
  return rows;
}

export type TeacherDraft = {
  id?: string;
  firstName: string;
  lastName: string;
  subject: string;
  weeklyHours: number;
  homeroomClass: string;
  photo: string;
};

export function validateTeacher(draft: TeacherDraft): string | null {
  if (draft.lastName.trim().length < 2) return "Насабро пурра нависед.";
  if (draft.firstName.trim().length < 1) return "Номро нависед.";
  if (draft.subject.trim().length < 2) return "Фанро нависед.";
  if (!Number.isFinite(draft.weeklyHours) || draft.weeklyHours < 1 || draft.weeklyHours > 36) {
    return "Соатҳои ҳафта аз 1 то 36 бошад.";
  }
  if (draft.homeroomClass && !CLASSES.includes(draft.homeroomClass as (typeof CLASSES)[number])) {
    return "Синфро аз рӯйхат гиред.";
  }
  return null;
}

function toTeacher(row: RosterTeacher, hours: number): Teacher {
  return {
    id: `t-${row.no}`,
    no: row.no,
    ...splitLegacyName(row.name),
    subject: "",
    weeklyHours: hours,
    homeroomClass: "",
    photo: "",
  };
}

export function seedBoard(): BoardState {
  const cells: Record<string, string> = {};
  fill("main", MAIN_GRID, cells);
  fill("extra", EXTRA_GRID, cells);
  return {
    school: { ...SCHOOL_SEED },
    teachers: ROSTER.map((row) => toTeacher(row, hoursFor(row.no, cells, "main"))),
    extraTeachers: EXTRA_ROSTER.map((teacher) => ({ ...teacher })),
    cells,
  };
}

export function rosterOf(state: Pick<BoardState, "teachers" | "extraTeachers">, board: BoardId) {
  return board === "extra" ? state.extraTeachers : state.teachers;
}

export function nextNumber(teachers: { no: number }[]): number {
  const used = new Set(teachers.map((teacher) => teacher.no));
  let no = 1;
  while (used.has(no)) no += 1;
  return no;
}
