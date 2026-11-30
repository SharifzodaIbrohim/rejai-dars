import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { clsx } from "clsx";
import { Printer, RotateCcw } from "lucide-react";
import {
  BOARDS,
  CLASSES,
  DAY_BAND,
  PERIOD_COUNT,
  clashKeys,
  displayName,
  hoursFor,
  type BoardId,
} from "@/lib/schedule/board";
import { DAYS } from "@/lib/schedule/model";
import { useSchedule } from "@/lib/schedule/store";

const MARKS = [
  { id: "СТ", label: "С/Т" },
  { id: "МАҲФИЛ", label: "Маҳфил" },
  { id: "ХОЛӢ", label: "Холӣ" },
] as const;

export function WallChart() {
  const school = useSchedule((state) => state.school);
  const teachers = useSchedule((state) => state.teachers);
  const extraTeachers = useSchedule((state) => state.extraTeachers);
  const cells = useSchedule((state) => state.cells);
  const setSchool = useSchedule((state) => state.setSchool);
  const stampCell = useSchedule((state) => state.stampCell);
  const renameExtra = useSchedule((state) => state.renameExtra);
  const addExtra = useSchedule((state) => state.addExtra);
  const resetDemo = useSchedule((state) => state.resetDemo);
  const [board, setBoard] = useState<BoardId>("main");
  const [pen, setPen] = useState("2");
  const [extraName, setExtraName] = useState("");

  const roster = board === "extra" ? extraTeachers : teachers;
  const clashes = useMemo(() => clashKeys(cells, board), [cells, board]);
  const penLabel =
    pen === "СТ" ? "С/Т" : pen === "МАҲФИЛ" ? "Маҳфил" : pen === "ХОЛӢ" ? "Холӣ" : penTeacher(roster, pen);

  return (
    <section className="space-y-4">
      <div className="rounded-xl border border-line bg-card px-4 py-4 text-center">
        <p className="text-xs text-muted">«Тасдиқ мекунам» · директори муассиса</p>
        <input
          aria-label="Директор"
          value={school.director}
          onChange={(event) => setSchool({ director: event.target.value })}
          className="mx-auto mt-1 block w-full max-w-xs border-b border-line bg-transparent text-center text-sm"
        />
        <h2 className="mt-3 font-display text-2xl text-poster sm:text-3xl">
          {board === "main" ? "Ҷадвали дарсӣ" : "Ҷадвали дарсҳои иловагӣ"}
        </h2>
        <p className="mt-1 text-sm text-muted">{school.name}</p>
        <label className="mt-2 inline-flex items-center gap-2 text-sm">
          соли таҳсили
          <input
            aria-label="Соли таҳсил"
            value={school.year}
            onChange={(event) => setSchool({ year: event.target.value })}
            className="w-28 border-b border-line bg-transparent text-center"
          />
        </label>
      </div>

      <div className="no-print flex flex-wrap items-center gap-2">
        {BOARDS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setBoard(item.id);
              setPen((current) => {
                if (current === "СТ" || current === "МАҲФИЛ" || current === "ХОЛӢ") return current;
                const list = item.id === "extra" ? extraTeachers : teachers;
                return list.some((teacher) => String(teacher.no) === current) ? current : String(list[0]?.no ?? "1");
              });
            }}
            className={clsx(
              "min-h-11 rounded-lg border px-3 text-sm",
              board === item.id ? "border-poster bg-poster text-on-poster" : "border-line bg-card",
            )}
          >
            {item.title}
          </button>
        ))}
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-card px-3 text-sm"
        >
          <Printer className="size-4" /> Чоп
        </button>
        <button
          type="button"
          onClick={() => resetDemo()}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-card px-3 text-sm"
        >
          <RotateCcw className="size-4" /> Намунаи аввал
        </button>
      </div>

      <p className="no-print text-sm leading-relaxed text-muted">
        Қалам: <span className="font-semibold text-ink">{penLabel}</span>. Аввал рақамро гиред, баъд чашмакро пахш
        кунед. Пахши дуюм бо рақами дигар гурӯҳи 10/12 месозад. Агар як рақам дар як соат ду синф бошад, чашмак сурхча
        мешавад.
      </p>

      <div className="no-print flex gap-2 overflow-x-auto pb-1">
        {roster.map((teacher) => {
          const label = "name" in teacher ? teacher.name : displayName(teacher);
          return (
            <button
              key={teacher.no}
              type="button"
              onClick={() => setPen(String(teacher.no))}
              className={clsx(
                "min-h-11 shrink-0 rounded-lg border px-3 text-left text-sm",
                pen === String(teacher.no) ? "border-poster bg-poster text-on-poster" : "border-line bg-card",
              )}
            >
              <span className="font-semibold">{teacher.no}.</span> {label || "—"}
            </button>
          );
        })}
        {MARKS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setPen(item.id)}
            className={clsx(
              "min-h-11 shrink-0 rounded-lg border px-3 text-sm",
              pen === item.id ? "border-ink bg-ink text-card" : "border-line bg-card",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-line bg-card">
        <table className="w-full border-collapse text-center text-xs sm:text-sm">
          <thead>
            <tr className="bg-poster text-on-poster">
              <th className="sticky left-0 z-30 bg-poster px-1 py-2">Рӯз</th>
              <th className="sticky left-9 z-30 bg-poster px-2 py-2">№</th>
              {CLASSES.map((label) => (
                <th key={label} className="sticky top-0 z-20 min-w-12 bg-poster px-1 py-2">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DAYS.map((day) =>
              Array.from({ length: PERIOD_COUNT }, (_, index) => {
                const period = index + 1;
                const band = DAY_BAND[day.id];
                return (
                  <tr key={`${day.id}-${period}`} className={band}>
                    {period === 1 ? (
                      <th rowSpan={PERIOD_COUNT} className={clsx("writing-up sticky left-0 z-10 w-9 px-1 py-2", band)}>
                        {day.name}
                      </th>
                    ) : null}
                    <th className={clsx("sticky left-9 z-10 px-2 py-1", band)}>{period}</th>
                    {CLASSES.map((label, classIndex) => {
                      const key = `${board}:${day.id}:${period}:${classIndex}`;
                      const value = cells[key] ?? "";
                      const active = pen !== "ХОЛӢ" && value.split("/").includes(pen);
                      const clash = value.split("/").some((token) => clashes.has(`${day.id}:${period}:${token}`));
                      return (
                        <td key={label} className="border border-line p-0.5">
                          <button
                            type="button"
                            aria-label={`${day.name} соати ${period} синфи ${label}`}
                            onClick={() => stampCell(board, day.id, period, classIndex, pen)}
                            className={clsx(
                              "flex min-h-9 w-full items-center justify-center rounded px-0.5 font-semibold tabular-nums",
                              active && "bg-poster text-on-poster",
                              clash && "ring-2 ring-inset ring-clay",
                              !value && "text-muted",
                            )}
                          >
                            {value === "СТ" ? "С/Т" : value || "·"}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              }),
            )}
          </tbody>
        </table>
      </div>

      <div className="overflow-x-auto rounded-xl border border-line bg-card">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line text-muted">
              <th className="px-3 py-2">№</th>
              <th className="px-3 py-2">Омӯзгор</th>
              <th className="px-3 py-2">Соат</th>
            </tr>
          </thead>
          <tbody>
            {board === "main"
              ? teachers.map((teacher) => (
                  <tr key={teacher.id} className="border-b border-line last:border-0">
                    <td className="px-3 py-2 font-semibold">{teacher.no}</td>
                    <td className="px-3 py-2">
                      <Link to="/cabinet/$no" params={{ no: String(teacher.no) }} className="font-semibold">
                        {displayName(teacher) || "Бе ном"}
                      </Link>
                      <span className="mt-0.5 block text-muted">{teacher.subject || "фан сабт нашудааст"}</span>
                    </td>
                    <td className="px-3 py-2 font-display text-lg tabular-nums">{hoursFor(teacher.no, cells, "main")}</td>
                  </tr>
                ))
              : extraTeachers.map((teacher) => (
                  <tr key={teacher.no} className="border-b border-line last:border-0">
                    <td className="px-3 py-2 font-semibold">{teacher.no}</td>
                    <td className="px-3 py-2">
                      <input
                        aria-label={`Номи омӯзгори иловагии ${teacher.no}`}
                        value={teacher.name}
                        onChange={(event) => renameExtra(teacher.no, event.target.value)}
                        className="h-10 w-full bg-transparent"
                      />
                    </td>
                    <td className="px-3 py-2 font-display text-lg tabular-nums">
                      {hoursFor(teacher.no, cells, "extra")}
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>

      {board === "extra" ? (
        <form
          className="no-print flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            addExtra(extraName);
            setExtraName("");
          }}
        >
          <input
            value={extraName}
            onChange={(event) => setExtraName(event.target.value)}
            placeholder="Номи омӯзгор дар варақаи иловагӣ"
            className="h-11 min-w-0 flex-1 rounded-lg border border-line bg-card px-3 text-sm"
          />
          <button type="submit" className="h-11 rounded-lg bg-pine px-3 text-sm text-on-pine">
            Илова
          </button>
        </form>
      ) : (
        <p className="no-print text-sm text-muted">
          Ном, фан ва соати шартнома аз бахши «Омӯзгорон» сабт мешавад. Дар ин ҷо танҳо рақам ба чашмак меравад.
        </p>
      )}

      <p className="flex flex-wrap items-end justify-between gap-3 border-t border-line pt-4 text-sm">
        <span>Муовини директор оид ба таълим</span>
        <input
          aria-label="Муовини директор"
          value={school.deputy}
          onChange={(event) => setSchool({ deputy: event.target.value })}
          className="border-b border-ink bg-transparent text-right font-display text-lg"
        />
      </p>
    </section>
  );
}

function penTeacher(roster: Array<{ no: number; name?: string; firstName?: string; lastName?: string }>, pen: string) {
  const teacher = roster.find((item) => String(item.no) === pen);
  if (!teacher) return pen;
  if (teacher.name) return `${teacher.no}. ${teacher.name}`;
  return `${teacher.no}. ${displayName({ firstName: teacher.firstName ?? "", lastName: teacher.lastName ?? "" }) || "бе ном"}`;
}
