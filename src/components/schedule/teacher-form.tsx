import { useRef, useState, type ReactNode } from "react";
import { CLASSES, type Teacher, type TeacherDraft } from "@/lib/schedule/board";
import { readPortrait } from "@/lib/schedule/photo";
import { useSchedule } from "@/lib/schedule/store";
import { Portrait } from "./portrait";

const SUBJECTS = [
  "Забон ва адабиёти тоҷик",
  "Забони русӣ",
  "Забони англисӣ",
  "Математика",
  "Физика",
  "Химия",
  "Биология",
  "Таърих",
  "Ҷуғрофия",
  "Информатика",
  "Технология",
  "Тарбияи ҷисмонӣ",
];

const empty: TeacherDraft = {
  firstName: "",
  lastName: "",
  subject: "",
  weeklyHours: 18,
  homeroomClass: "",
  photo: "",
};

export function draftFrom(teacher: Teacher): TeacherDraft {
  return {
    id: teacher.id,
    firstName: teacher.firstName,
    lastName: teacher.lastName,
    subject: teacher.subject,
    weeklyHours: teacher.weeklyHours || 18,
    homeroomClass: teacher.homeroomClass,
    photo: teacher.photo,
  };
}

export function TeacherForm({
  initial,
  onDone,
}: {
  initial?: TeacherDraft;
  onDone?: () => void;
}) {
  const saveTeacher = useSchedule((state) => state.saveTeacher);
  const [draft, setDraft] = useState<TeacherDraft>(initial ?? empty);
  const [homeroom, setHomeroom] = useState(Boolean(initial?.homeroomClass));
  const [error, setError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const photoRef = useRef<HTMLInputElement>(null);

  function patch(partial: Partial<TeacherDraft>) {
    setDraft((current) => ({ ...current, ...partial }));
  }

  return (
    <form
      className="rounded-xl border border-line bg-card p-4"
      onSubmit={(event) => {
        event.preventDefault();
        const message = saveTeacher({ ...draft, homeroomClass: homeroom ? draft.homeroomClass : "" });
        if (message) {
          setError(message);
          return;
        }
        setError("");
        if (!initial) {
          setDraft(empty);
          setHomeroom(false);
        }
        onDone?.();
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-pine-deep">{initial ? "Таҳрири омӯзгор" : "Сабти омӯзгор"}</h2>
          <p className="mt-1 text-sm text-muted">Ном, фан, соат, роҳбарии синф ва сурат.</p>
        </div>
        <Portrait
          teacher={{ ...draft, no: 0 }}
          className="size-16 rounded-full"
        />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Field label="Ном">
          <input
            required
            value={draft.firstName}
            onChange={(event) => patch({ firstName: event.target.value })}
            className={inputClass}
            autoComplete="given-name"
          />
        </Field>
        <Field label="Насаб">
          <input
            required
            value={draft.lastName}
            onChange={(event) => patch({ lastName: event.target.value })}
            className={inputClass}
            autoComplete="family-name"
          />
        </Field>
        <Field label="Омӯзгори кадом фан">
          <input
            required
            list="subjects"
            value={draft.subject}
            onChange={(event) => patch({ subject: event.target.value })}
            className={inputClass}
          />
          <datalist id="subjects">
            {SUBJECTS.map((subject) => (
              <option key={subject} value={subject} />
            ))}
          </datalist>
        </Field>
        <Field label="Соат дар як ҳафта">
          <input
            required
            type="number"
            min={1}
            max={36}
            value={draft.weeklyHours}
            onChange={(event) => patch({ weeklyHours: Number(event.target.value) })}
            className={inputClass}
          />
        </Field>
      </div>

      <label className="mt-4 flex min-h-11 items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={homeroom}
          onChange={(event) => {
            setHomeroom(event.target.checked);
            if (!event.target.checked) patch({ homeroomClass: "" });
          }}
        />
        Роҳбари синф аст
      </label>
      {homeroom ? (
        <Field label="Кадом синф">
          <select
            required
            value={draft.homeroomClass}
            onChange={(event) => patch({ homeroomClass: event.target.value })}
            className={inputClass}
          >
            <option value="">Синфро гиред</option>
            {CLASSES.map((label) => (
              <option key={label} value={label}>
                {label}
              </option>
            ))}
          </select>
        </Field>
      ) : null}

      <Field label="Сурати омӯзгор">
        <button
          type="button"
          onClick={() => photoRef.current?.click()}
          className="min-h-11 rounded-lg border border-line bg-paper px-3 text-sm"
        >
          {draft.photo ? "Суратро иваз кардан" : "Сурат гузоштан"}
        </button>
        <input
          ref={photoRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (!file) return;
            void readPortrait(file)
              .then((photo) => {
                setPhotoError("");
                patch({ photo });
              })
              .catch(() => setPhotoError("Сурат хонда нашуд. Аксро то 8 МБ гиред."));
          }}
        />
      </Field>
      {photoError ? <p className="mt-2 text-sm text-clay">{photoError}</p> : null}
      {error ? <p className="mt-3 text-sm text-clay">{error}</p> : null}

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="submit" className="min-h-11 rounded-lg bg-pine px-4 text-sm font-semibold text-on-pine">
          {initial ? "Нигоҳ доштан" : "Сабт кардан"}
        </button>
        {onDone ? (
          <button type="button" onClick={onDone} className="min-h-11 rounded-lg border border-line px-4 text-sm">
            Бекор
          </button>
        ) : null}
      </div>
    </form>
  );
}

const inputClass = "h-11 w-full rounded-lg border border-line bg-paper px-3 text-sm";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="mt-3 block text-sm">
      <span className="mb-1 block text-muted">{label}</span>
      {children}
    </label>
  );
}
