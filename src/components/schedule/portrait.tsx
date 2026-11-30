import { cn } from "@/lib/cn";
import { displayName, monogram, type Teacher } from "@/lib/schedule/board";

export function Portrait({
  teacher,
  className,
}: {
  teacher: Pick<Teacher, "photo" | "firstName" | "lastName" | "no">;
  className?: string;
}) {
  if (teacher.photo) {
    return <img src={teacher.photo} alt={displayName(teacher)} className={cn("object-cover", className)} />;
  }
  const letter = monogram(teacher);
  return (
    <span className={cn("grid place-items-center bg-pine-deep font-display text-on-pine", className)}>
      {letter || "?"}
    </span>
  );
}
