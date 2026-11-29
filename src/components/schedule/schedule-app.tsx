import { useEffect, useMemo, useRef, useState } from "react";
import { clsx } from "clsx";
import {
  BookOpen,
  CalendarDays,
  Download,
  Printer,
  RotateCcw,
  School,
  Trash2,
  Upload,
  UserPlus,
  Users,
  Wifi,
  WifiOff,
} from "lucide-react";
import { WeekGrid } from "@/components/schedule/week-grid";
import { teacherHours, useSchedule, type RegisterInput } from "@/lib/schedule/store";
import {
  DAYS,
  GRADES,
  PERIODS,
  SECTIONS,
  SUBJECTS,
  classKey,
  hoursOf,
  subjectById,
  todayIndex,
  type Lesson,
  type Load,
  type Teacher,
} from "@/lib/schedule/model";

type Tab = "home" | "register" | "teacher" | "class";

const TABS: { id: Tab; label: string; icon: typeof School }[] = [
  { id: "home", label: "Имрӯз", icon: School },
  { id: "register", label: "Бақайд", icon: UserPlus },
  { id: "teacher", label: "Муаллим", icon: BookOpen },
  { id: "class", label: "Синф", icon: Users },
];

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("tg-TJ", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function ScheduleApp() {
  const school = useSchedule((state) => state.school);
  const teachers = useSchedule((state) => state.teachers);
  const lessons = useSchedule((state) => state.lessons);
  const setSchool = useSchedule((state) => state.setSchool);
  const register = useSchedule((state) => state.register);
  const removeTeacher = useSchedule((state) => state.removeTeacher);
  const rebuildTeacher = useSchedule((state) => state.rebuildTeacher);
  const moveLesson = useSchedule((state) => state.moveLesson);
  const resetDemo = useSchedule((state) => state.resetDemo);
  const importSnapshot = useSchedule((state) => state.importSnapshot);

  const [tab, setTab] = useState<Tab>("home");
  const [online, setOnline] = useState(true);
  const [teacherId, setTeacherId] = useState(teachers[0]?.id ?? "");
  const [classId, setClassId] = useState("7А");
  const [selectedLesson, setSelectedLesson] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void useSchedule.persist.rehydrate();
  }, []);

  useEffect(() => {
    const sync = () => setOnline(navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  useEffect(() => {
    if ("serviceWorker" in navigator && import.meta.env.PROD) {
      void navigator.serviceWorker.register("/sw.js");
    }
  }, []);

  useEffect(() => {
    if (!teachers.some((teacher) => teacher.id === teacherId)) {
      setTeacherId(teachers[0]?.id ?? "");
    }
  }, [teachers, teacherId]);

  const classes = useMemo(() => {
    const keys = new Set<string>();
    for (const teacher of teachers) {
      for (const load of teacher.loads) keys.add(classKey(load.grade, load.section));
    }
    return Array.from(keys).sort((a, b) => a.localeCompare(b, "tg"));
  }, [teachers]);

  useEffect(() => {
    if (classes.length && !classes.includes(classId)) setClassId(classes[0]);
  }, [classes, classId]);

  const today = todayIndex();
  const todayLessons = lessons
    .filter((lesson) => lesson.day === today)
    .sort((a, b) => a.period - b.period || a.grade - b.grade);

  const activeTeacher = teachers.find((teacher) => teacher.id === teacherId) ?? null;
  const teacherLessons = lessons.filter((lesson) => lesson.teacherId === teacherId);
  const classLessons = lessons.filter(
    (lesson) => classKey(lesson.grade, lesson.section) === classId,
  );

  function onCell(day: number, period: number, lesson: Lesson | null) {
    if (lesson) {
      setSelectedLesson(lesson.id);
      return;
    }
    if (!selectedLesson) return;
    const moved = moveLesson(selectedLesson, day, period);
    setNotice(moved ? "Дарс кӯчонида шуд." : "Ин хона банд аст — муаллим ё синф аллакай дарс дорад.");
    if (moved) setSelectedLesson(null);
  }

  function exportFile() {
    const blob = new Blob(
      [
        JSON.stringify(
          { version: 1, school, teachers, lessons },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "rejai-dars.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function onImport(file: File) {
    try {
      const data = JSON.parse(await file.text()) as unknown;
      setNotice(
        importSnapshot(data)
          ? "Маълумот ворид шуд."
          : "Файл хонда нашуд. Файли rejai-dars.json-ро интихоб кунед.",
      );
    } catch {
      setNotice("Файл хонда нашуд.");
    }
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="bg-pine-deep text-on-pine">
        <div className="mx-auto flex max-w-6xl items-start justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-lg border border-gold bg-pine">
              <BookOpen className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-xl leading-none">Реҷаи дарс</p>
              <p className="mt-1 max-w-xs text-sm text-on-pine/80">{school.name}</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className="rounded-full border border-gold px-3 py-1 text-xs tracking-wide text-gold">
              {school.year}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-on-pine/80">
              {online ? <Wifi className="size-3.5" /> : <WifiOff className="size-3.5" />}
              {online ? "Дар дастгоҳ нигоҳ дошта мешавад" : "Ҳолати офлайн"}
            </span>
          </div>
        </div>
        <div className="h-0.5 bg-gold" />
        <div className="h-px bg-pine" />
      </header>

      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-5 lg:grid-cols-[220px_1fr]">
        <nav className="no-print hidden lg:flex lg:flex-col lg:gap-2">
          {TABS.map((item) => (
            <NavButton key={item.id} item={item} active={tab === item.id} onClick={() => setTab(item.id)} />
          ))}
          <p className="mt-4 px-3 text-xs leading-relaxed text-muted">
            Бақайдгирӣ мисли варақаи расмӣ: рамзи RD дода мешавад ва реҷа худкор ҷой мегирад.
          </p>
        </nav>

        <main className="pb-24 lg:pb-6">
          {notice ? (
            <p className="mb-4 rounded-lg border border-line bg-card px-4 py-3 text-sm">{notice}</p>
          ) : null}

          {tab === "home" ? (
            <HomeView
              schoolName={school.name}
              schoolYear={school.year}
              teacherCount={teachers.length}
              lessonCount={lessons.length}
              classCount={classes.length}
              today={today}
              todayLessons={todayLessons}
              lessons={lessons}
              teachers={teachers}
              onSchool={setSchool}
              onRegister={() => setTab("register")}
              onExport={exportFile}
              onImportPick={() => fileRef.current?.click()}
              onReset={() => {
                resetDemo();
                setNotice("Намуна барқарор шуд.");
              }}
              onOpenTeacher={(id) => {
                setTeacherId(id);
                setTab("teacher");
              }}
            />
          ) : null}

          {tab === "register" ? (
            <RegisterView
              onSave={(input) => {
                const result = register(input);
                setTeacherId(result.teacher.id);
                setTab("teacher");
                setNotice(
                  result.missed
                    ? `${result.teacher.code} дода шуд. ${result.missed} соат ҷой нагириф — ҷадвалро кушоед ва танзим кунед.`
                    : `${result.teacher.name} бо рамзи ${result.teacher.code} ба қайд гирифта шуд. Реҷа худкор сохта шуд.`,
                );
              }}
            />
          ) : null}

          {tab === "teacher" ? (
            <BoardView
              title="Реҷаи муаллим"
              empty="Ҳанӯз муаллим нест. Аввал бақайд кунед."
              options={teachers.map((teacher) => ({
                id: teacher.id,
                label: teacher.name,
                hint: teacher.subject,
              }))}
              selected={teacherId}
              onSelect={(id) => {
                setTeacherId(id);
                setSelectedLesson(null);
              }}
              teacher={activeTeacher}
              lessons={teacherLessons}
              selectedLesson={selectedLesson}
              caption={(lesson) => classKey(lesson.grade, lesson.section)}
              onCell={onCell}
              onRemove={
                activeTeacher
                  ? () => {
                      removeTeacher(activeTeacher.id);
                      setNotice("Муаллим ва реҷааш ҳазф шуд.");
                    }
                  : undefined
              }
              onRebuild={
                activeTeacher
                  ? () => {
                      const missed = rebuildTeacher(activeTeacher.id);
                      setNotice(
                        missed
                          ? `Аз нав сохта шуд, ${missed} соат бе ҷой монд.`
                          : "Реҷа аз нав, бе бархӯрд, сохта шуд.",
                      );
                    }
                  : undefined
              }
            />
          ) : null}

          {tab === "class" ? (
            <BoardView
              title="Реҷаи синф"
              empty="Синф ҳанӯз дарс надорад."
              options={classes.map((id) => ({ id, label: `Синфи ${id}`, hint: "" }))}
              selected={classId}
              onSelect={(id) => {
                setClassId(id);
                setSelectedLesson(null);
              }}
              lessons={classLessons}
              selectedLesson={selectedLesson}
              caption={(lesson) =>
                teachers.find((teacher) => teacher.id === lesson.teacherId)?.name ?? lesson.subject
              }
              onCell={onCell}
            />
          ) : null}
        </main>
      </div>

      <nav className="no-print fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card lg:hidden">
        <ul className="grid grid-cols-4">
          {TABS.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setTab(item.id)}
                className={clsx(
                  "flex min-h-14 w-full flex-col items-center justify-center gap-1 text-xs",
                  tab === item.id ? "text-pine" : "text-muted",
                )}
              >
                <item.icon className="size-5" aria-hidden="true" />
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <input
        ref={fileRef}
        className="hidden"
        type="file"
        accept="application/json"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void onImport(file);
          event.target.value = "";
        }}
      />
    </div>
  );
}

function NavButton({
  item,
  active,
  onClick,
}: {
  item: (typeof TABS)[number];
  active: boolean;
  onClick: () => void;
}) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        "flex min-h-11 items-center gap-2 rounded-lg px-3 text-left text-sm",
        active ? "bg-pine text-on-pine" : "text-ink hover:bg-mist",
      )}
    >
      <Icon className="size-4" aria-hidden="true" />
      {item.label}
    </button>
  );
}

function LessonList({
  lessons,
  teachers,
  onOpenTeacher,
}: {
  lessons: Lesson[];
  teachers: Teacher[];
  onOpenTeacher: (id: string) => void;
}) {
  if (!lessons.length) {
    return <p className="mt-3 text-sm text-muted">Дар ин рӯз дарс нест.</p>;
  }
  return (
    <ul className="mt-4 divide-y divide-line">
      {lessons.map((lesson) => {
        const period = PERIODS.find((item) => item.n === lesson.period);
        const teacher = teachers.find((item) => item.id === lesson.teacherId);
        return (
          <li key={lesson.id}>
            <button
              type="button"
              onClick={() => onOpenTeacher(lesson.teacherId)}
              className="flex w-full items-center gap-3 py-3 text-left"
            >
              <span className="w-16 shrink-0 text-sm text-muted">{period?.start}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{lesson.subject}</span>
                <span className="block truncate text-sm text-muted">
                  {teacher?.name} · синфи {classKey(lesson.grade, lesson.section)}
                </span>
              </span>
              <span className="text-sm text-pine">х. {lesson.room}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function HomeView({
  schoolName,
  schoolYear,
  teacherCount,
  lessonCount,
  classCount,
  today,
  todayLessons,
  lessons,
  teachers,
  onSchool,
  onRegister,
  onExport,
  onImportPick,
  onReset,
  onOpenTeacher,
}: {
  schoolName: string;
  schoolYear: string;
  teacherCount: number;
  lessonCount: number;
  classCount: number;
  today: number | null;
  todayLessons: Lesson[];
  lessons: Lesson[];
  teachers: Teacher[];
  onSchool: (patch: { name?: string; year?: string }) => void;
  onRegister: () => void;
  onExport: () => void;
  onImportPick: () => void;
  onReset: () => void;
  onOpenTeacher: (id: string) => void;
}) {
  const dayName = today === null ? "Якшанбе" : DAYS[today].name;
  const [peek, setPeek] = useState(today ?? 0);
  const peekLessons = lessons
    .filter((lesson) => lesson.day === peek)
    .sort((a, b) => a.period - b.period || a.grade - b.grade);
  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-line bg-card p-5">
        <p className="text-xs tracking-widest text-gold">ВАРАҚАИ МАКТАБ</p>
        <h1 className="mt-2 font-display text-3xl leading-tight text-pine-deep">
          Реҷаи дарсии муаллимон
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
          Номи муаллим ва фанни ӯро нависед. Соатҳои ҳафта аз рӯи фан пешниҳод мешаванд
          ва дарсҳо худкор, бе бархӯрд, ба ҷадвал медароянд. Ҳама чиз дар ҳамин дастгоҳ
          мемонад ва бе интернет кор мекунад.
        </p>
        <button
          type="button"
          onClick={onRegister}
          className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-pine px-4 text-sm font-semibold text-on-pine"
        >
          <UserPlus className="size-4" aria-hidden="true" />
          Бақайдгирии муаллим
        </button>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <Stat label="Муаллимон" value={String(teacherCount)} />
        <Stat label="Дарс дар ҳафта" value={String(lessonCount)} />
        <Stat label="Синфҳо" value={String(classCount)} />
      </section>

      <section className="rounded-xl border border-line bg-card p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl text-pine-deep">Имрӯз · {dayName}</h2>
          <CalendarDays className="size-5 text-gold" aria-hidden="true" />
        </div>
        {today === null ? (
          <p className="mt-3 text-sm text-muted">Якшанбе рӯзи дарс нест. Реҷаи рӯзи корӣ дар поён аст.</p>
        ) : todayLessons.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Барои имрӯз дарс гузошта нашудааст.</p>
        ) : (
          <LessonList lessons={todayLessons} teachers={teachers} onOpenTeacher={onOpenTeacher} />
        )}
      </section>

      <section className="rounded-xl border border-line bg-card p-5">
        <h2 className="font-display text-2xl text-pine-deep">Реҷаи рӯз</h2>
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {DAYS.map((day) => (
            <button
              key={day.id}
              type="button"
              onClick={() => setPeek(day.id)}
              className={clsx(
                "min-h-11 shrink-0 rounded-lg border px-3 text-sm",
                peek === day.id ? "border-pine bg-pine text-on-pine" : "border-line bg-paper",
              )}
            >
              {day.short}
            </button>
          ))}
        </div>
        <LessonList lessons={peekLessons} teachers={teachers} onOpenTeacher={onOpenTeacher} />
      </section>

      <section className="no-print rounded-xl border border-line bg-card p-5">
        <h2 className="font-display text-xl text-pine-deep">Муассиса</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1 block text-muted">Ном</span>
            <input
              value={schoolName}
              onChange={(event) => onSchool({ name: event.target.value })}
              className="h-11 w-full rounded-lg border border-line bg-paper px-3"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-muted">Соли таҳсил</span>
            <input
              value={schoolYear}
              onChange={(event) => onSchool({ year: event.target.value })}
              className="h-11 w-full rounded-lg border border-line bg-paper px-3"
            />
          </label>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <ToolButton icon={Download} label="Содирот" onClick={onExport} />
          <ToolButton icon={Upload} label="Воридот" onClick={onImportPick} />
          <ToolButton icon={RotateCcw} label="Намуна" onClick={onReset} />
          <ToolButton icon={Printer} label="Чоп" onClick={() => window.print()} />
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-card px-4 py-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 font-display text-3xl text-pine-deep">{value}</p>
    </div>
  );
}

function ToolButton({
  icon: Icon,
  label,
  onClick,
}: {
  icon: typeof Download;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-paper px-3 text-sm"
    >
      <Icon className="size-4 text-pine" aria-hidden="true" />
      {label}
    </button>
  );
}

function RegisterView({ onSave }: { onSave: (input: RegisterInput) => void }) {
  const [name, setName] = useState("");
  const [subjectId, setSubjectId] = useState(SUBJECTS[0].id);
  const [room, setRoom] = useState(SUBJECTS[0].room);
  const [loads, setLoads] = useState<Load[]>(SUBJECTS[0].loads);
  const [error, setError] = useState<string | null>(null);
  const subject = subjectById(subjectId);

  function chooseSubject(id: string) {
    const next = subjectById(id);
    setSubjectId(id);
    setRoom(next.room);
    setLoads(next.loads.map((load) => ({ ...load })));
  }

  function updateLoad(index: number, patch: Partial<Load>) {
    setLoads((current) =>
      current.map((load, i) => (i === index ? { ...load, ...patch } : load)),
    );
  }

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (name.trim().length < 3) {
          setError("Ному насабро пурра нависед.");
          return;
        }
        if (hoursOf(loads) < 1) {
          setError("Ақаллан як синф бо соат интихоб кунед.");
          return;
        }
        setError(null);
        onSave({
          name,
          subjectId,
          subject: subject.name,
          room,
          loads,
        });
        setName("");
      }}
    >
      <section className="rounded-xl border border-line bg-card p-5">
        <p className="text-xs tracking-widest text-gold">БАҚАЙДГИРӢ</p>
        <h1 className="mt-2 font-display text-3xl text-pine-deep">Муаллими нав</h1>
        <p className="mt-2 text-sm text-muted">
          Фанро интихоб кунед — синфҳо ва соати ҳафта худашон меоянд. Баъд реҷа бе
          даст задан ба чашмакҳо сохта мешавад.
        </p>
        <label className="mt-5 block text-sm">
          <span className="mb-1 block font-medium">Ному насаб</span>
          <input
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Масалан: Каримова Заррина"
            className="h-11 w-full rounded-lg border border-line bg-paper px-3"
          />
        </label>
        <label className="mt-4 block text-sm">
          <span className="mb-1 block font-medium">Синфхона</span>
          <input
            value={room}
            onChange={(event) => setRoom(event.target.value)}
            className="h-11 w-full rounded-lg border border-line bg-paper px-3 sm:max-w-xs"
          />
        </label>
      </section>

      <section>
        <h2 className="mb-3 font-display text-xl text-pine-deep">Фанни дарс</h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {SUBJECTS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => chooseSubject(item.id)}
              className={clsx(
                "min-h-11 rounded-lg border px-3 py-2 text-left text-sm",
                item.id === subjectId
                  ? "border-pine bg-pine text-on-pine"
                  : "border-line bg-card",
              )}
            >
              {item.name}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-line bg-card p-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl text-pine-deep">Соатҳои пешниҳодӣ</h2>
            <p className="mt-1 text-sm text-muted">Ҷамъ: {hoursOf(loads)} соат дар ҳафта</p>
          </div>
          <button
            type="button"
            onClick={() => setLoads((current) => [...current, { grade: 7, section: "А", hours: 2 }])}
            className="min-h-11 rounded-lg border border-line px-3 text-sm"
          >
            Синф илова
          </button>
        </div>
        <ul className="mt-4 space-y-2">
          {loads.map((load, index) => (
            <li key={`${load.grade}${load.section}${index}`} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2">
              <select
                aria-label="Синф"
                value={load.grade}
                onChange={(event) => updateLoad(index, { grade: Number(event.target.value) })}
                className="h-11 rounded-lg border border-line bg-paper px-2"
              >
                {GRADES.map((grade) => (
                  <option key={grade} value={grade}>
                    {grade}
                  </option>
                ))}
              </select>
              <select
                aria-label="Гурӯҳ"
                value={load.section}
                onChange={(event) => updateLoad(index, { section: event.target.value })}
                className="h-11 rounded-lg border border-line bg-paper px-2"
              >
                {SECTIONS.map((section) => (
                  <option key={section} value={section}>
                    {section}
                  </option>
                ))}
              </select>
              <input
                aria-label="Соат"
                type="number"
                min={1}
                max={8}
                value={load.hours}
                onChange={(event) => updateLoad(index, { hours: Number(event.target.value) })}
                className="h-11 rounded-lg border border-line bg-paper px-2"
              />
              <button
                type="button"
                aria-label="Нест кардани сатр"
                onClick={() => setLoads((current) => current.filter((_, i) => i !== index))}
                className="grid size-11 place-items-center rounded-lg border border-line text-clay"
              >
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
        {error ? <p className="mt-3 text-sm text-clay">{error}</p> : null}
        <button
          type="submit"
          className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-pine px-4 text-sm font-semibold text-on-pine"
        >
          Ба қайд гирифтан ва сохтани реҷа
        </button>
      </section>
    </form>
  );
}

function BoardView({
  title,
  empty,
  options,
  selected,
  onSelect,
  teacher,
  lessons,
  selectedLesson,
  caption,
  onCell,
  onRemove,
  onRebuild,
}: {
  title: string;
  empty: string;
  options: { id: string; label: string; hint: string }[];
  selected: string;
  onSelect: (id: string) => void;
  teacher?: Teacher | null;
  lessons: Lesson[];
  selectedLesson: string | null;
  caption: (lesson: Lesson) => string;
  onCell: (day: number, period: number, lesson: Lesson | null) => void;
  onRemove?: () => void;
  onRebuild?: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  if (!options.length) {
    return <p className="rounded-xl border border-line bg-card p-5 text-sm text-muted">{empty}</p>;
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl text-pine-deep">{title}</h1>
        <button type="button" onClick={() => window.print()} className="no-print min-h-11 rounded-lg border border-line bg-card px-3 text-sm">
          Чоп
        </button>
      </div>
      <div className="no-print flex gap-2 overflow-x-auto pb-1">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => onSelect(option.id)}
            className={clsx(
              "min-h-11 shrink-0 rounded-lg border px-3 text-left text-sm",
              option.id === selected ? "border-pine bg-pine text-on-pine" : "border-line bg-card",
            )}
          >
            <span className="block font-medium">{option.label}</span>
            {option.hint ? <span className="block text-xs opacity-80">{option.hint}</span> : null}
          </button>
        ))}
      </div>
      {teacher ? (
        <article className="rounded-xl border border-gold/50 bg-card p-5">
          <p className="text-xs tracking-widest text-gold">ВАРАҚАИ БАҚАЙДГИРӢ</p>
          <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-pine-deep">{teacher.name}</h2>
              <p className="text-sm text-muted">
                {teacher.subject} · {teacherHours(teacher)} соат · х. {teacher.room}
              </p>
              <p className="mt-1 text-xs text-muted">Сана: {formatDate(teacher.createdAt)}</p>
            </div>
            <p className="rounded-full border border-gold px-4 py-2 font-display text-lg text-gold">
              {teacher.code}
            </p>
          </div>
          <div className="no-print mt-4 flex flex-wrap gap-2">
            {onRebuild ? (
              <button type="button" onClick={onRebuild} className="min-h-11 rounded-lg border border-line px-3 text-sm">
                Аз нав сохтан
              </button>
            ) : null}
            {onRemove ? (
              <button
                type="button"
                onClick={() => {
                  if (!confirm) {
                    setConfirm(true);
                    return;
                  }
                  onRemove();
                }}
                className="min-h-11 rounded-lg border border-clay px-3 text-sm text-clay"
              >
                {confirm ? "Тасдиқи ҳазф" : "Ҳазф"}
              </button>
            ) : null}
          </div>
        </article>
      ) : null}
      <p className="no-print text-sm text-muted">
        Дарсро пахш кунед, баъд чашмаки холӣ — кӯчонида мешавад, агар муаллим ва синф озод бошанд.
      </p>
      <WeekGrid
        lessons={lessons}
        caption={caption}
        selectedId={selectedLesson}
        onCell={onCell}
      />
    </div>
  );
}
