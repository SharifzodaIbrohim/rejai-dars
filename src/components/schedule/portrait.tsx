import { clsx } from "clsx";
import { User } from "lucide-react";
import { displayName, monogram, type Teacher } from "@/lib/schedule/board";

export function Portrait({
  teacher,
  className,
}: {
  teacher: Pick<Teacher, "photo" | "firstName" | "lastName" | "no">;
  className?: string;
}) {
  if (teacher.photo) {
    return <img src={teacher.photo} alt={displayName(teacher)} className={clsx("object-cover", className)} />;
  }
  const letter = monogram(teacher);
  return (
    <span className={clsx("grid place-items-center bg-pine-deep font-display text-on-pine", className)}>
      {letter || <User className="size-5" aria-hidden="true" />}
    </span>
  );
}
