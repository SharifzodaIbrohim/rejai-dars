import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { clashKeys, displayName, hoursFor } from "@/lib/schedule/board";
import { useSchedule } from "@/lib/schedule/store";
import { AppBar } from "./app-bar";
import { Portrait } from "./portrait";

export function HomePage() {
  const navigate = useNavigate();
  const school = useSchedule((state) => state.school);
  const teachers = useSchedule((state) => state.teachers);
  const cells = useSchedule((state) => state.cells);
  const enter = useSchedule((state) => state.enter);
  const [query, setQuery] = useState("");

  const named = teachers.filter((teacher) => displayName(teacher));
  const clashes = useMemo(() => clashKeys(cells, "main").size, [cells]);
  const chartHours = useMemo(
    () => teachers.reduce((sum, teacher) => sum + hoursFor(teacher.no, cells, "main"), 0),
    [teachers, cells],
  );
  const homeroom = named.filter((teacher) => teacher.homeroomClass).length;
  const needle = query.trim().toLowerCase();
  const visible = named.filter((teacher) => {
    if (!needle) return true;
    return `${displayName(teacher)} ${teacher.subject} ${teacher.no}`.toLowerCase().includes(needle);
  });

  function openAdmin(role: "director" | "deputy") {
    enter(role, null);
    void navigate({ to: "/admin" });
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <AppBar />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <section className="grid gap-8 border-b border-line pb-8 lg:grid-cols-[1.4fr_0.8fr] lg:items-end">
          <div>
            <p className="text-sm text-gold">Соли таҳсили {school.year}</p>
            <h1 className="mt-2 max-w-3xl font-display text-4xl leading-tight text-pine-deep sm:text-5xl">
              {school.name}
            </h1>
            <p className="mt-4 max-w-2xl text-pretty text-base leading-relaxed text-muted">
              Ин намунаи кории як мактаби Бохтар аст. Ҳамин сохтор барои директори ҳар мактаби шаҳр, муовин ва
              кабинети шахсии ҳар омӯзгор кушода мешавад: сабт, ҷадвал ва маош.
            </p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => openAdmin("director")}
                className="min-h-11 rounded-lg bg-pine px-4 text-sm font-semibold text-on-pine"
              >
                Панели директор
              </button>
              <button
                type="button"
                onClick={() => openAdmin("deputy")}
                className="min-h-11 rounded-lg border border-line bg-card px-4 text-sm font-semibold"
              >
                Панели муовин
              </button>
            </div>
            <p className="mt-3 text-sm text-muted">
              Директор: {school.director || "—"}. Муовин: {school.deputy || "—"}.
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-3">
            <Stat label="Омӯзгор" value={String(named.length)} />
            <Stat label="Соат дар ҷадвал" value={String(chartHours)} />
            <Stat label="Роҳбари синф" value={String(homeroom)} />
            <Stat label="Бархӯрд" value={String(clashes)} />
          </dl>
        </section>

        <section className="py-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-3xl text-pine-deep">Кабинетҳои омӯзгорон</h2>
              <p className="mt-1 text-sm text-muted">Ҳар омӯзгор ҷадвали худ ва ҳисоби маошро мебинад.</p>
            </div>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Ҷустуҷӯи ном ё фан"
              aria-label="Ҷустуҷӯи омӯзгор"
              className="h-11 w-full rounded-lg border border-line bg-card px-3 text-sm sm:w-64"
            />
          </div>
          <ul className="mt-5 divide-y divide-line overflow-hidden rounded-xl border border-line bg-card">
            {visible.length === 0 ? (
              <li className="px-4 py-6 text-sm text-muted">Омӯзгор ёфт нашуд.</li>
            ) : (
              visible.map((teacher) => (
                <li key={teacher.id}>
                  <Link
                    to="/cabinet/$no"
                    params={{ no: String(teacher.no) }}
                    onClick={() => enter("teacher", teacher.no)}
                    className="flex min-h-16 items-center gap-3 px-3 py-2"
                  >
                    <Portrait teacher={teacher} className="size-11 shrink-0 rounded-full" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">
                        {teacher.no}. {displayName(teacher)}
                      </span>
                      <span className="block truncate text-sm text-muted">
                        {teacher.subject || "Фан ҳанӯз сабт нашудааст"}
                        {teacher.homeroomClass ? ` · роҳбари ${teacher.homeroomClass}` : ""}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block font-display text-lg tabular-nums">{teacher.weeklyHours}</span>
                      <span className="block text-xs text-muted">соат</span>
                    </span>
                  </Link>
                </li>
              ))
            )}
          </ul>
        </section>
      </main>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-card px-4 py-3">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="font-display text-3xl tabular-nums text-pine-deep">{value}</dd>
    </div>
  );
}
