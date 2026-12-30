import {
  useState,
  useRef,
  useEffect,
  type ReactElement,
  cloneElement,
} from "react";
import { Link, useNavigate } from "react-router";
import {
  type Exam,
  type ExamService,
  FieldError,
  durationError,
  formatTime,
} from "../services/exams";
type Options = Record<string, string>;
type Props = {
  exam?: Exam;
  service: ExamService;
  saved: (exam: Exam) => void;
  classes: Options;
  subjects: Options;
  bank: Options;
  simulate: (v: string) => void;
};
function Field({
  name,
  label,
  error,
  children,
}: {
  name: string;
  label: string;
  error?: string;
  children: ReactElement<Record<string, unknown>>;
}) {
  return (
    <div>
      <label htmlFor={name}>{label}</label>
      {cloneElement(children, {
        id: name,
        "aria-invalid": !!error,
        "aria-describedby": error ? name + "-error" : undefined,
      })}
      {error && (
        <p role="alert" id={name + "-error"}>
          {error}
        </p>
      )}
    </div>
  );
}
export function Editor({
  exam,
  service,
  saved,
  classes,
  subjects,
  bank,
  simulate,
}: Props) {
  const navigate = useNavigate();
  const published = exam?.status === "Scheduled";
  const [review, show] = useState(published);
  const [title, setTitle] = useState(exam?.title ?? "");
  const [subjectId, subject] = useState(exam?.subjectId ?? "");
  const [classId, group] = useState(exam?.classId ?? "");
  const [minutes, duration] = useState(String(exam?.durationMinutes ?? ""));
  const [start, schedule] = useState(
    exam?.startsAt
      ? new Date(Date.parse(exam.startsAt) + 330 * 60000)
          .toISOString()
          .slice(0, 16)
      : "",
  );
  const [marks, assign] = useState<Record<string, string>>(
    Object.fromEntries(
      exam?.questions.map((q) => [q.questionId, String(q.marks)]) ?? [],
    ),
  );
  const questions = Object.entries(marks).map(([questionId, m]) => ({
    questionId,
    marks: Number(m),
  }));
  const total = questions.reduce(
    (sum, q) => sum + (Number.isFinite(q.marks) && q.marks > 0 ? q.marks : 0),
    0,
  );
  const [errors, report] = useState<Options>({});
  const [busy, wait] = useState(false);
  const [failed, fail] = useState(false);
  const [notice, message] = useState(!!exam);
  const mode = useRef<HTMLSelectElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const id = useRef(exam?.id ?? crypto.randomUUID());
  const focusErrors = useRef(false);
  const mounted = useRef(true);
  useEffect(
    () => () => {
      mounted.current = false;
    },
    [],
  );
  useEffect(() => {
    heading.current?.focus();
  }, [review]);
  useEffect(() => {
    const first = Object.keys(errors)[0];
    if (first && focusErrors.current) document.getElementById(first)?.focus();
    focusErrors.current = false;
  }, [errors]);
  const date = new Date(start + ":00+05:30");
  const valid = Number.isFinite(date.getTime());
  function validate(publish: boolean) {
    const e: Options = {};
    if (!title.trim()) e.title = "Enter an exam title.";
    if (!subjectId) e.subjectId = "Select a subject.";
    if (!classId) e.classId = "Select a class.";
    if (
      !/^\d+$/.test(minutes) ||
      !Number.isSafeInteger(Number(minutes)) ||
      Number(minutes) <= 0
    )
      e.durationMinutes = durationError;
    if (
      (start && !valid) ||
      (publish && (!valid || date.getTime() <= Date.now()))
    )
      e.startsAt = "Choose a future start time in IST.";
    if (publish && !questions.length)
      e.questions = "Add at least one question.";
    for (const q of questions)
      if (!Number.isSafeInteger(q.marks) || q.marks <= 0)
        e[q.questionId] = "Enter positive whole marks.";
    focusErrors.current = true;
    report(e);
    if (Object.keys(e).length) {
      show(false);
      return false;
    }
    return true;
  }
  async function save(publish = false) {
    if (busy || !validate(publish)) return;
    if (mode.current) {
      simulate(mode.current.value);
      mode.current.value = "";
    }
    wait(true);
    fail(false);
    message(false);
    try {
      const result = await service.save({
        id: id.current,
        title: title.trim(),
        subjectId,
        classId,
        durationMinutes: Number(minutes),
        startsAt: valid ? date.toISOString() : null,
        questions,
        status: publish ? "Scheduled" : "Draft",
      });
      saved(result);
      if (mounted.current) {
        message(true);
        if (!exam) navigate("/teacher/exams/" + result.id, { replace: true });
      }
    } catch (error) {
      if (error instanceof FieldError) {
        show(false);
        focusErrors.current = true;
        report({ [error.field]: error.message });
      } else fail(true);
    } finally {
      wait(false);
    }
  }
  function options(data: Options) {
    return (
      <>
        <option value="">Select…</option>
        {Object.entries(data).map(([key, value]) => (
          <option key={key} value={key}>
            {value}
          </option>
        ))}
      </>
    );
  }
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!review) void save();
      }}
      onChange={(event) => {
        const key = (event.target as HTMLElement).id;
        if (!key) return;
        message(false);
        if (errors[key]) {
          const next = { ...errors };
          delete next[key];
          report(next);
        }
        fail(false);
      }}
    >
      <div className="row">
        <h1 ref={heading} tabIndex={-1}>
          {published
            ? "Scheduled exam"
            : review
              ? "Review exam"
              : exam
                ? "Edit exam"
                : "Create exam"}
        </h1>
        <Link to="/teacher/exams">All exams</Link>
      </div>
      {review ? (
        <section className="p-6">
          <small>
            {published ? "SIMULATED PUBLICATION" : "READY FOR REVIEW"}
          </small>
          <h2 className="my-3">{title}</h2>
          <p>
            {subjects[subjectId]} · {classes[classId]} · {minutes} min
          </p>
          <p>{valid ? formatTime(date.toISOString()) : "Unscheduled"}</p>
          {questions.map((q) => (
            <div className="row border-t mt-5 pt-4" key={q.questionId}>
              {bank[q.questionId]}
              <strong>{q.marks} marks</strong>
            </div>
          ))}
          <h3 className="mt-5">Total marks: {total}</h3>
        </section>
      ) : (
        <fieldset disabled={busy}>
          <section className="p-6">
            <h2>Exam details</h2>
            <div className="grid sm:grid-cols-2 gap-5 mt-5">
              <div className="sm:col-span-2">
                <Field name="title" label="Exam title" error={errors.title}>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </Field>
              </div>
              <Field name="subjectId" label="Subject" error={errors.subjectId}>
                <select
                  required
                  value={subjectId}
                  onChange={(e) => subject(e.target.value)}
                >
                  {options(subjects)}
                </select>
              </Field>
              <Field name="classId" label="Class" error={errors.classId}>
                <select
                  required
                  value={classId}
                  onChange={(e) => group(e.target.value)}
                >
                  {options(classes)}
                </select>
              </Field>
              <Field
                name="durationMinutes"
                label="Duration (minutes)"
                error={errors.durationMinutes}
              >
                <input
                  required
                  inputMode="numeric"
                  value={minutes}
                  onChange={(e) => duration(e.target.value)}
                />
              </Field>
              <Field
                name="startsAt"
                label="Start date and time (IST, UTC+05:30)"
                error={errors.startsAt}
              >
                <input
                  type="datetime-local"
                  value={start}
                  onChange={(e) => schedule(e.target.value)}
                />
              </Field>
            </div>
            <p className="mt-3">
              Schedule and questions are optional for drafts.
            </p>
          </section>
          <section className="p-6">
            <div className="row">
              <h2
                id="questions"
                tabIndex={-1}
                aria-describedby={errors.questions ? "bank-error" : undefined}
              >
                Question Bank
              </h2>
              <strong aria-live="polite">Total marks: {total}</strong>
            </div>
            {!questions.length && <p>No questions selected.</p>}
            {errors.questions && (
              <p id="bank-error" role="alert">
                {errors.questions}
              </p>
            )}
            {Object.entries(bank).map(([key, text], index) => (
              <div className="row border-t pt-4 mt-4" key={key}>
                <div className="flex-1 min-w-40">{text}</div>
                {key in marks && (
                  <div className="w-24">
                    <Field
                      name={key}
                      label={"Marks Q" + (index + 1)}
                      error={errors[key]}
                    >
                      <input
                        inputMode="numeric"
                        value={marks[key]}
                        onChange={(e) =>
                          assign({ ...marks, [key]: e.target.value })
                        }
                      />
                    </Field>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const next = { ...marks };
                    if (key in next) delete next[key];
                    else next[key] = index === 1 ? "10" : "5";
                    assign(next);
                    report({});
                    message(false);
                    fail(false);
                  }}
                >
                  {key in marks ? "Remove" : "Add"} Q{index + 1}
                </button>
              </div>
            ))}
          </section>
          <label className="block my-4">
            Dev only · next save
            <select defaultValue="" ref={mode}>
              <option value="">Normal</option>
              <option value="field">Duration error</option>
              <option value="network">Network failure</option>
            </select>
          </label>
        </fieldset>
      )}
      {busy && <p role="status">Saving…</p>}
      {notice && !review && <p role="status">Draft saved locally</p>}
      {failed && (
        <p role="alert">
          Save failed. Your values are still here.{" "}
          <button type="button" onClick={() => void save(review)}>
            Retry
          </button>
        </p>
      )}
      {!published && (
        <div className="flex gap-3 flex-wrap mt-4">
          {review ? (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  show(false);
                  fail(false);
                }}
              >
                Cancel review
              </button>
              <button
                type="button"
                disabled={busy}
                className="primary"
                onClick={() => dialog.current?.showModal()}
              >
                Publish demo
              </button>
            </>
          ) : (
            <>
              <button disabled={busy} type="submit">
                Save draft
              </button>
              <button
                disabled={busy}
                type="button"
                className="primary"
                onClick={() => {
                  if (validate(true)) {
                    fail(false);
                    show(true);
                  }
                }}
              >
                Review exam
              </button>
            </>
          )}
        </div>
      )}
      <dialog ref={dialog}>
        <h2>Simulate publication?</h2>
        <p className="my-4">
          This locks the local demo exam. Nobody will be notified.
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => dialog.current?.close()}>
            Cancel
          </button>
          <button
            type="button"
            className="primary"
            onClick={() => {
              dialog.current?.close();
              void save(true);
            }}
          >
            Confirm publication
          </button>
        </div>
      </dialog>
    </form>
  );
}
