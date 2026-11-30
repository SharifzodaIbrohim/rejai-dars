import { Link } from "@tanstack/react-router";
import { DAYS, PERIODS } from "@/lib/schedule/model";
import { displayName, hoursFor, placementsFor } from "@/lib/schedule/board";
import { formatSomoni, formatStavka, paySlip } from "@/lib/schedule/pay";
import { teacherByNo, useSchedule } from "@/lib/schedule/store";
import { AppBar } from "./app-bar";
import { Portrait } from "./portrait";

export function CabinetPage({ no }: { no: string }) {
  const teacherNo = Number(no);
  const school = useSchedule((state) => state.school);
  const teachers = useSchedule((state) => state.teachers);
  const cells = useSchedule((state) => state.cells);
  const teacher = teacherByNo(teachers, teacherNo);

  if (!teacher) {
    return (
      <div className="min-h-screen bg-paper text-ink">
        <AppBar />
        <main className="mx-auto max-w-3xl px-4 py-10">
          <h1 className="font-display text-3xl text-pine-deep">Кабинет ёфт нашуд</h1>
          <Link to="/" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-pine">
            Ба саҳифаи асосӣ
          </Link>
        </main>
      </div>
    );
  }

  const placements = placementsFor(teacher.no, cells, "main");
  const chartHours = hoursFor(teacher.no, cells, "main");
  const pay = paySlip(teacher, school);
  const gap = chartHours - teacher.weeklyHours;

  return (
    <div className="min-h-screen bg-paper text-ink">
      <AppBar />
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-6">
        <section className="flex items-start gap-4">
          <Portrait teacher={teacher} className="size-20 rounded-2xl" />
          <div className="min-w-0">
            <p className="text-sm text-gold">Кабинети шахсӣ · рақами {teacher.no}</p>
            <h1 className="font-display text-4xl leading-tight text-pine-deep">{displayName(teacher) || "Бе ном"}</h1>
            <p className="mt-1 text-sm text-muted">
              {teacher.subject || "Фан сабт нашудааст"}
              {teacher.homeroomClass ? ` · роҳбари синфи ${teacher.homeroomClass}` : " · роҳбари синф нест"}
            </p>
          </div>
        </section>

        <section className="rounded-xl border border-line bg-card p-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-pine-deep">Маош</h2>
              <p className="text-sm text-muted">{formatStavka(pay.stavka)} баст дар ҳафта</p>
            </div>
            <p className="font-display text-3xl tabular-nums text-pine-deep">{formatSomoni(pay.total)}</p>
          </div>
          <dl className="mt-4 space-y-2 text-sm">
            <Row label={`Дарсҳо · ${teacher.weeklyHours} соат`} value={formatSomoni(pay.lessonPay)} />
            <Row
              label={teacher.homeroomClass ? `Роҳбарии ${teacher.homeroomClass}` : "Роҳбарии синф"}
              value={formatSomoni(pay.homeroomPay)}
            />
          </dl>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            1 баст = {school.rateHours} соат = {formatSomoni(school.baseSomoni)}. Ин меъёри миёнаи синфҳои 5–11 аз
            1 сентябри 2026, бе иловапулиҳои дигар аст. Роҳбарӣ {school.homeroomPercent}% аз ҳамин меъёр аст.
            Рақамро директор дар бахши «Мактаб» иваз мекунад.
          </p>
          {gap !== 0 ? (
            <p className="mt-3 text-sm text-clay">
              Дар ҷадвал {chartHours} соат аст, дар шартнома {teacher.weeklyHours}. Маош аз рӯи шартнома ҳисоб шуд.
            </p>
          ) : (
            <p className="mt-3 text-sm text-muted">Соатҳои ҷадвал бо шартнома баробаранд: {chartHours}.</p>
          )}
        </section>

        <section>
          <h2 className="font-display text-2xl text-pine-deep">Ҷадвали ҳамин ҳафта</h2>
          {placements.length === 0 ? (
            <p className="mt-3 rounded-xl border border-line bg-card px-4 py-6 text-sm text-muted">
              Дар ҷадвали асосӣ ҳанӯз соате ба ин рақам гузошта нашудааст.
            </p>
          ) : (
            <div className="mt-3 space-y-3">
              {DAYS.map((day) => {
                const rows = placements.filter((item) => item.day === day.id);
                if (!rows.length) return null;
                return (
                  <div key={day.id} className="rounded-xl border border-line bg-card">
                    <h3 className="border-b border-line px-4 py-2 font-display text-lg">{day.name}</h3>
                    <ul>
                      {rows.map((item) => {
                        const bell = PERIODS.find((period) => period.n === item.period);
                        return (
                          <li key={`${item.period}-${item.classLabel}`} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                            <span>
                              <span className="font-semibold">{item.period}-ум</span>
                              <span className="text-muted"> {bell ? `${bell.start}–${bell.end}` : ""}</span>
                            </span>
                            <span className="text-right">
                              синфи {item.classLabel}
                              {item.partners.length ? (
                                <span className="block text-muted">гурӯҳ бо {item.partners.join("/")}</span>
                              ) : null}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line pb-2">
      <dt className="text-muted">{label}</dt>
      <dd className="shrink-0 font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
