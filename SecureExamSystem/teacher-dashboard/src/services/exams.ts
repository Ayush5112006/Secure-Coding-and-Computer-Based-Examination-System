export type Draft = {
  title: string;
  subjectId: string;
  classId: string;
  durationMinutes: number;
  startsAt: string | null;
  questions: { questionId: string; marks: number }[];
};
export type Exam = Draft & { id: string; status: "Draft" | "Scheduled" };
export interface ExamService {
  list(): Promise<Exam[]>;
  save(exam: Exam): Promise<Exam>;
}
export const durationError =
  "Enter a whole number of minutes greater than zero.";
export class FieldError extends Error {
  constructor(
    public field: keyof Draft,
    message: string,
  ) {
    super(message);
  }
}
export const formatTime = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "Asia/Kolkata",
      }) + " IST"
    : "Unscheduled";
