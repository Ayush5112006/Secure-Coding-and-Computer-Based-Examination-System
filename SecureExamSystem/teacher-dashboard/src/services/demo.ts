import {
  durationError,
  FieldError,
  type Exam,
  type ExamService,
} from "./exams";
export const subjects: Record<string, string> = {
  ds: "Data Structures",
  db: "Database Systems",
  os: "Operating Systems",
  cn: "Computer Networks",
};
export const classes: Record<string, string> = {
  a: "CSE 6A",
  b: "CSE 6B",
  c: "CSE 6C",
};
export const bank: Record<string, string> = {
  q1: "Explain the difference between a stack and a queue.",
  q2: "Trace a binary search on a sorted array of eight values.",
  q3: "Describe a use case for a hash table.",
};
export const users = [
  ["Mira Shah", "Teacher"],
  ["Jay Roy", "Teacher"],
  ["Anya Das", "Administrator"],
];
export const results = [
  ["SQL Fundamentals", "CSE 6B", "28 / 30", "82%"],
  ["Process Scheduling", "CSE 6A", "31 / 32", "76%"],
];
const key = "PRJ_CSE_6_2027_60:demo:teacher-01:v1";
const pause = () => new Promise((resolve) => setTimeout(resolve, 350));
function seed(): Exam[] {
  return [
    "Data Structures Midterm",
    "Database Design Quiz",
    "Memory Management",
    "Network Fundamentals",
  ].map((title, i) => ({
    title,
    id: String(i),
    subjectId: Object.keys(subjects)[i],
    classId: ["a", "b", "a", "c"][i],
    durationMinutes: [90, 45, 60, 30][i],
    startsAt: i
      ? null
      : new Date(Date.now() + 172800000).toISOString().slice(0, 16) +
        ":00.000Z",
    questions: i
      ? []
      : [
          { questionId: "q1", marks: 5 },
          { questionId: "q2", marks: 10 },
        ],
    status: i ? "Draft" : "Scheduled",
  }));
}
function read(): Exam[] {
  const raw = localStorage.getItem(key);
  if (raw) return JSON.parse(raw);
  const records = seed();
  localStorage.setItem(key, JSON.stringify(records));
  return records;
}
export const demo: ExamService = {
  async list() {
    await pause();
    return read();
  },
  async save(exam) {
    const failure = nextFailure;
    nextFailure = "";
    await pause();
    if (failure === "field")
      throw new FieldError("durationMinutes", durationError);
    if (failure === "network") throw Error("Demo network failure");
    localStorage.setItem(
      key,
      JSON.stringify([exam, ...read().filter((e) => e.id !== exam.id)]),
    );
    return exam;
  },
};
let nextFailure = "";
export function simulate(value: string) {
  nextFailure = value;
}
