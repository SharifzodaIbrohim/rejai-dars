import { useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { clashKeys, displayName, hoursFor } from "@/lib/schedule/board";
import { formatSomoni, paySlip } from "@/lib/schedule/pay";
import { useSchedule, type Role } from "@/lib/schedule/store";
import { AppBar } from "./app-bar";
import { Portrait } from "./portrait";
import { TeacherForm, draftFrom } from "./teacher-form";
import { WallChart } from "./wall-chart";

const TABS = [
  { id: "overview", label: "Назар" },
  { id: "teachers", label: "Омӯзгорон" },
  { id: "chart", label: "Ҷадвал" },
  { id: "school", label: "Мактаб" },
] as const;

type TabId = (typeof TABS)[number]["id"];

const ROLE_LINE: Record<Role, string> = {
  director: "Шумо ҷадвал, сабти омӯзгор ва меъёри маошро тасдиқ мекунед.",
  deputy: "Шумо ҷадвалро месозед ва сабти омӯзгоронро мебаред.",
  teacher: "Ин панели роҳбарӣ аст. Ба кабинети худ баргардед, агар танҳо дарсҳоятонро мебинед.",
};

export function AdminPage() {
  const school = useSchedule((state) => state.school);
  const teachers = useSchedule((state) => state.teachers);
  const cells = useSchedule((state) => state.cells);
  const session = useSchedule((state) => state.session);
  const enter = useSchedule((state) => state.enter);
  const setSchool = useSchedule((state) => state.setSchool);
  const removeTeacher = useSchedule((state) => state.removeTeacher);
  const importSnapshot = useSchedule((state) => state.importSnapshot);
  const [tab, setTab] = useState<TabId>("overview");
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<number | null>(null);
  const [importNote, setImportNote] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const named = teachers.filter((teacher) => displayName(teacher));
  const clashes = useMemo(() => clashKeys(cells, "main").size, [cells]);
  const missing = named.filter((teacher) => !teacher.subject);
  const payroll = named.reduce((sum, teacher) => sum + paySlip(teacher, school).total, 0);
  const editing = teachers.find((teacher) => teacher.id === editingId) ?? null;

  function exportFile() {
    const blob = new Blob(
      [JSON.stringify({ version: 4, school, teachers, extraTeachers: useSchedule.getState().extraTeachers, cells }, null, 2)],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "rejai-dars.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <AppBar />
      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[220px_1fr]">
        <aside className="space-y-4">
          <div>
            <p className="text-sm text-gold">{session.role === "deputy" ? "Муовини директор" : "Директор"}</p>
            <h1 className="font-display text-3xl text-pine-deep">Роҳбарӣ</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">{ROLE_LINE[session.role]}</p>
          </div>
          <div className="flex flex-wrap gap-2 lg:flex-col">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={
                  tab === item.id
                    ? "min-h-11 rounded-lg bg-pine px-3 text-left text-sm font-semibold text-on-pine"
                    : "min-h-11 rounded-lg border border-line bg-card px-3 text-left text-sm"
                }
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="flex rounded-lg border border-line bg-card p-1">
            <button
              type="button"
              onClick={() => enter("director", null)}
              className={session.role === "director" ? "min-h-11 flex-1 rounded-md bg-pine px-3 text-sm text-on-pine" : "min-h-11 flex-1 rounded-md px-3 text-sm text-muted"}
            >
              Директор
            </button>
            <button
              type="button"
              onClick={() => enter("deputy", null)}
              className={session.role === "deputy" ? "min-h-11 flex-1 rounded-md bg-pine px-3 text-sm text-on-pine" : "min-h-11 flex-1 rounded-md px-3 text-sm text-muted"}
            >
              Муовин
            </button>
          </div>
        </aside>

        <div className="min-w-0">
          {tab === "overview" ? (
            <section className="space-y-4">
              <h2 className="font-display text-3xl text-pine-deep">{school.name}</h2>
              <dl className="grid gap-3 sm:grid-cols-3">
                <Card label="Маоши ҳисобшуда" value={formatSomoni(payroll)} />
                <Card label="Бе фан" value={String(missing.length)} />
                <Card label="Бархӯрд дар ҷадвал" value={String(clashes)} />
              </dl>
              <div className="rounded-xl border border-line bg-card p-4">
                <h3 className="font-display text-xl">Аввал инҳоро пур кунед</h3>
                <p className="mt-1 text-sm text-muted">
                  Намунаи литсей ном ва соати ҷадвалро дорад. Фан, роҳбарӣ ва сурат ҳанӯз аз дасти шумост.
                </p>
                <ul className="mt-3 divide-y divide-line">
                  {(missing.length ? missing : named).slice(0, 6).map((teacher) => (
                    <li key={teacher.id} className="flex items-center justify-between gap-3 py-2">
                      <span className="truncate text-sm">
                        {teacher.no}. {displayName(teacher)}
                        <span className="text-muted"> · {teacher.subject || "фан нест"}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setTab("teachers");
                          setCreating(false);
                          setEditingId(teacher.id);
                        }}
                        className="min-h-11 shrink-0 text-sm font-semibold text-pine"
                      >
                        Пур кардан
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ) : null}

          {tab === "teachers" ? (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-3xl text-pine-deep">Омӯзгорон</h2>
                <button
                  type="button"
                  onClick={() => {
                    setCreating(true);
                    setEditingId(null);
                  }}
                  className="min-h-11 rounded-lg bg-pine px-3 text-sm font-semibold text-on-pine"
                >
                  Сабти нав
                </button>
              </div>
              {creating ? <TeacherForm onDone={() => setCreating(false)} /> : null}
              {editing ? <TeacherForm key={editing.id} initial={draftFrom(editing)} onDone={() => setEditingId(null)} /> : null}
              <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
                {teachers.map((teacher) => {
                  const chartHours = hoursFor(teacher.no, cells, "main");
                  return (
                    <li key={teacher.id} className="flex flex-wrap items-center gap-3 px-3 py-3">
                      <Portrait teacher={teacher} className="size-12 rounded-full" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">
                          {teacher.no}. {displayName(teacher) || "Бе ном"}
                        </p>
                        <p className="truncate text-sm text-muted">
                          {teacher.subject || "фан нест"} · шартнома {teacher.weeklyHours} · ҷадвал {chartHours}
                          {teacher.homeroomClass ? ` · роҳбари ${teacher.homeroomClass}` : ""}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Link to="/cabinet/$no" params={{ no: String(teacher.no) }} className="inline-flex min-h-11 items-center text-sm font-semibold text-pine">
                          Кабинет
                        </Link>
                        <button type="button" onClick={() => { setCreating(false); setEditingId(teacher.id); }} className="min-h-11 text-sm">
                          Таҳрир
                        </button>
                        {pendingDelete === teacher.no ? (
                          <button type="button" onClick={() => { removeTeacher(teacher.no); setPendingDelete(null); }} className="min-h-11 text-sm text-clay">
                            Тасдиқ
                          </button>
                        ) : (
                          <button type="button" onClick={() => setPendingDelete(teacher.no)} className="min-h-11 text-sm text-muted">
                            Нест
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          {tab === "chart" ? <WallChart /> : null}

          {tab === "school" ? (
            <section className="space-y-4">
              <h2 className="font-display text-3xl text-pine-deep">Мактаб</h2>
              <p className="text-sm leading-relaxed text-muted">
                Номи литсей танҳо намуна аст. Барои мактаби дигари Бохтар ном, роҳбар ва меъёри маошро иваз кунед.
                Меъёри пешниҳодӣ 2 460 сомонӣ барои 1 баст (18 соат, синфҳои 5–11) аз 1 сентябри 2026, бе иловапулӣ аст.
                Роҳбарии синф 15 фоизи ҳамин меъёр аст.
              </p>
              <form className="grid gap-3 rounded-xl border border-line bg-card p-4 sm:grid-cols-2" onSubmit={(event) => event.preventDefault()}>
                <SchoolField label="Номи муассиса" className="sm:col-span-2">
                  <input value={school.name} onChange={(event) => setSchool({ name: event.target.value })} className={inputClass} />
                </SchoolField>
                <SchoolField label="Шаҳр">
                  <input value={school.district} onChange={(event) => setSchool({ district: event.target.value })} className={inputClass} />
                </SchoolField>
                <SchoolField label="Соли таҳсил">
                  <input value={school.year} onChange={(event) => setSchool({ year: event.target.value })} className={inputClass} />
                </SchoolField>
                <SchoolField label="Директор">
                  <input value={school.director} onChange={(event) => setSchool({ director: event.target.value })} className={inputClass} />
                </SchoolField>
                <SchoolField label="Муовин">
                  <input value={school.deputy} onChange={(event) => setSchool({ deputy: event.target.value })} className={inputClass} />
                </SchoolField>
                <SchoolField label="Маоши 1 баст, сомонӣ">
                  <input type="number" min={1} value={school.baseSomoni} onChange={(event) => setSchool({ baseSomoni: Number(event.target.value) })} className={inputClass} />
                </SchoolField>
                <SchoolField label="Соат дар 1 баст">
                  <input type="number" min={1} value={school.rateHours} onChange={(event) => setSchool({ rateHours: Number(event.target.value) })} className={inputClass} />
                </SchoolField>
                <SchoolField label="Иловапулии роҳбарӣ, %">
                  <input type="number" min={0} value={school.homeroomPercent} onChange={(event) => setSchool({ homeroomPercent: Number(event.target.value) })} className={inputClass} />
                </SchoolField>
              </form>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={exportFile} className="min-h-11 rounded-lg border border-line bg-card px-3 text-sm">
                  Содироти мактаб
                </button>
                <button type="button" onClick={() => fileRef.current?.click()} className="min-h-11 rounded-lg border border-line bg-card px-3 text-sm">
                  Воридот
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (!file) return;
                    void file.text().then((text) => {
                      try {
                        setImportNote(importSnapshot(JSON.parse(text)) ? "Файл хонда шуд." : "Ин файл барои ин барнома нест.");
                      } catch {
                        setImportNote("Файл хонда нашуд.");
                      }
                    });
                  }}
                />
              </div>
              {importNote ? <p className="text-sm text-muted">{importNote}</p> : null}
            </section>
          ) : null}
        </div>
      </main>
    </div>
  );
}

const inputClass = "h-11 w-full rounded-lg border border-line bg-paper px-3 text-sm";

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-card px-4 py-3">
      <p className="text-sm text-muted">{label}</p>
      <p className="font-display text-2xl text-pine-deep">{value}</p>
    </div>
  );
}

function SchoolField({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={className}>
      <span className="mb-1 block text-sm text-muted">{label}</span>
      {children}
    </label>
  );
}
