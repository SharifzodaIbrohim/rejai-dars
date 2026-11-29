import { clsx } from "clsx";
import { DAYS, PERIODS, classKey, type Lesson } from "@/lib/schedule/model";

type WeekGridProps = {
  lessons: Lesson[];
  caption: (lesson: Lesson) => string;
  selectedId: string | null;
  onCell: (day: number, period: number, lesson: Lesson | null) => void;
};

export function WeekGrid({ lessons, caption, selectedId, onCell }: WeekGridProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-card">
      <table className="w-full min-w-3xl border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line bg-mist text-pine-deep">
            <th className="sticky left-0 z-10 bg-mist px-3 py-3 font-medium">Соат</th>
            {DAYS.map((day) => (
              <th key={day.id} className="px-3 py-3 font-medium">
                {day.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PERIODS.map((period) => (
            <tr key={period.n} className="border-b border-line last:border-b-0">
              <th className="sticky left-0 z-10 bg-card px-3 py-3 text-left font-medium text-ink">
                <span className="block font-display text-base">{period.n}</span>
                <span className="block text-xs font-normal text-muted">
                  {period.start}–{period.end}
                </span>
              </th>
              {DAYS.map((day) => {
                const lesson =
                  lessons.find((item) => item.day === day.id && item.period === period.n) ??
                  null;
                const selected = lesson?.id === selectedId;
                return (
                  <td key={day.id} className="p-1.5 align-top">
                    <button
                      type="button"
                      onClick={() => onCell(day.id, period.n, lesson)}
                      className={clsx(
                        "flex min-h-16 w-full flex-col items-start rounded-lg border px-2 py-2 text-left",
                        lesson
                          ? "border-pine/30 bg-mist text-ink"
                          : "border-dashed border-line bg-paper text-muted",
                        selected && "border-gold bg-card ring-2 ring-gold",
                      )}
                    >
                      {lesson ? (
                        <>
                          <span className="font-semibold leading-tight">{lesson.subject}</span>
                          <span className="mt-1 text-xs text-pine-deep">{caption(lesson)}</span>
                          <span className="text-xs text-muted">х. {lesson.room}</span>
                        </>
                      ) : (
                        <span className="text-xs">холӣ</span>
                      )}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="sr-only">
        Синфҳо: {Array.from(new Set(lessons.map((lesson) => classKey(lesson.grade, lesson.section)))).join(", ")}
      </p>
    </div>
  );
}
