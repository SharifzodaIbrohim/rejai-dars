import { Link } from "@tanstack/react-router";
import { useSchedule, type Role } from "@/lib/schedule/store";

const ROLE_LABEL: Record<Role, string> = {
  director: "Директор",
  deputy: "Муовин",
  teacher: "Омӯзгор",
};

export function AppBar() {
  const school = useSchedule((state) => state.school);
  const session = useSchedule((state) => state.session);

  return (
    <header className="border-b border-line bg-card">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="min-w-0">
          <span className="block font-display text-xl leading-tight text-pine-deep">Реҷаи дарс</span>
          <span className="block truncate text-xs text-muted">Мактабҳои {school.district}</span>
        </Link>
        <div className="flex items-center gap-2">
          <span className="hidden text-sm text-muted sm:inline">{ROLE_LABEL[session.role]}</span>
          <Link to="/admin" className="inline-flex min-h-11 items-center rounded-lg bg-pine px-3 text-sm font-semibold text-on-pine">
            Роҳбарӣ
          </Link>
        </div>
      </div>
    </header>
  );
}
