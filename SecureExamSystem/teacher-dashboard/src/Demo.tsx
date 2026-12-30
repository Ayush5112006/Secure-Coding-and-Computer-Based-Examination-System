import { useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  NavLink,
  Link,
  Outlet,
  useLocation,
  useNavigate,
  useParams,
} from "react-router";
import {
  GraduationCap,
  LayoutDashboard,
  Files,
  LibraryBig,
  ChartColumn,
  Users,
  BookOpen,
  School,
  PanelLeft,
  Plus,
  CalendarDays,
  Clock3,
  FilePenLine,
  ArrowRight,
  ChevronRight,
  FlaskConical,
} from "lucide-react";
import {
  bank,
  subjects,
  classes,
  results,
  users,
  demo,
  simulate,
} from "./services/demo";
import { type Exam, formatTime } from "./services/exams";
import { Editor } from "./pages/Editor";
const teacher = [
  ["dashboard", "Dashboard", LayoutDashboard],
  ["exams", "Exams", Files],
  ["questions", "Question Bank", LibraryBig],
  ["results", "Results", ChartColumn],
] as const;
const admin = [
  ["dashboard", "Dashboard", LayoutDashboard],
  ["users", "Users", Users],
  ["classes", "Classes", School],
  ["subjects", "Subjects", BookOpen],
] as const;
function Layout({
  role,
  switchRole,
}: {
  role: string;
  switchRole: (role: string) => void;
}) {
  const [collapsed, toggle] = useState(false);
  const [open, expand] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const menu = role === "teacher" ? teacher : admin;
  const active = menu.find(
    ([path]) => location.pathname.split("/")[2] === path,
  )?.[1];
  useEffect(() => {
    expand(false);
    document.getElementById("content")?.focus();
  }, [location.pathname]);
  return (
    <div
      className={
        "shell " + (collapsed ? "compact " : "") + (open ? "open" : "")
      }
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          expand(false);
          document.getElementById("toggle")?.focus();
        }
      }}
    >
      <header>
        <button
          id="toggle"
          aria-label="Toggle navigation"
          aria-controls="navigation"
          onClick={() =>
            matchMedia("(max-width: 800px)").matches
              ? expand(!open)
              : toggle(!collapsed)
          }
        >
          <PanelLeft />
        </button>
        <span className="crumb capitalize">
          {role} workspace <ChevronRight size={16} /> {active}
        </span>
        <label className="role ml-auto">
          Dev role
          <select
            value={role}
            onChange={(e) => {
              switchRole(e.target.value);
              navigate("/" + e.target.value + "/dashboard");
            }}
          >
            <option value="teacher">Teacher</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <b className="avatar">{role === "teacher" ? "MS" : "AD"}</b>
      </header>
      <aside id="navigation">
        <div className="brand">
          <i>
            <GraduationCap />
          </i>
          <span>ExamDesk</span>
        </div>
        <small>WORKSPACE</small>
        <nav>
          {menu.map(([path, name, Icon]) => (
            <NavLink
              title={name}
              aria-label={name}
              key={path}
              to={"/" + role + "/" + path}
              onClick={() => expand(false)}
            >
              <Icon />
              <span>{name}</span>
            </NavLink>
          ))}
        </nav>
        <div className="demo">
          <FlaskConical />
          <span>
            Demo workspace
            <br />
            <em>Synthetic data only</em>
          </span>
        </div>
      </aside>
      <main id="content" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
}
function ExamList({ items }: { items: Exam[] }) {
  return items.length ? (
    <div>
      {items.map((e) => (
        <Link className="record" key={e.id} to={"/teacher/exams/" + e.id}>
          <i>
            <Files />
          </i>
          <div className="grow">
            <strong>{e.title}</strong>
            <p>
              {subjects[e.subjectId]} · {classes[e.classId]} ·{" "}
              {e.durationMinutes} min
            </p>
          </div>
          <span className={e.status === "Draft" ? "badge" : "badge green"}>
            {e.status}
          </span>
          <ChevronRight />
        </Link>
      ))}
    </div>
  ) : (
    <p className="p-6">No exams here yet.</p>
  );
}
function Home({ items, all = false }: { items: Exam[]; all?: boolean }) {
  const drafts = items.filter((e) => e.status === "Draft");
  const scheduled = items
    .filter(
      (e) => e.status === "Scheduled" && Date.parse(e.startsAt!) > Date.now(),
    )
    .sort((a, b) => a.startsAt!.localeCompare(b.startsAt!));
  const next = scheduled[0];
  return (
    <>
      <div className="row">
        <div>
          <h1>{all ? "Exams" : "Teacher dashboard"}</h1>
          <p>
            {all
              ? "Open a draft to edit or inspect a scheduled exam."
              : "Welcome back, Mira. Here’s your exam overview."}
          </p>
        </div>
        <Link className="primary" to="/teacher/exams/new">
          <Plus /> Create exam
        </Link>
      </div>
      {!all && (
        <>
          <div className="stats">
            {(
              [
                ["Upcoming exams", scheduled.length, CalendarDays],
                ["Draft exams", drafts.length, FilePenLine],
                ["Bank questions", Object.keys(bank).length, LibraryBig],
              ] as const
            ).map(([name, n, Icon]) => (
              <section key={name}>
                <i>
                  <Icon />
                </i>
                <div>
                  <p>{name}</p>
                  <b>{n}</b>
                </div>
              </section>
            ))}
          </div>
          <section className="hero">
            <small>
              <span />
              NEXT SCHEDULED EXAM
            </small>
            {next ? (
              <>
                <h2>{next.title}</h2>
                <p>
                  {classes[next.classId]} · {subjects[next.subjectId]}
                </p>
                <div className="flex flex-wrap gap-4 my-5">
                  <strong>
                    <CalendarDays />
                    {formatTime(next.startsAt)}
                  </strong>
                  <strong>
                    <Clock3 />
                    {next.durationMinutes} min
                  </strong>
                </div>
                <Link to={"/teacher/exams/" + next.id}>
                  View exam <ArrowRight />
                </Link>
              </>
            ) : (
              <p>No upcoming exams.</p>
            )}
          </section>
        </>
      )}
      <section>
        <div className="row p-5">
          <h2>{all ? "All exams" : "Drafts"}</h2>
          {!all && (
            <Link to="/teacher/exams">
              View all exams <ArrowRight />
            </Link>
          )}
        </div>
        <ExamList items={all ? items : drafts} />
      </section>
    </>
  );
}
function List({
  title,
  heads,
  rows,
}: {
  title: string;
  heads: string[];
  rows: string[][];
}) {
  return (
    <>
      <h1>{title}</h1>
      <section className="overflow-auto" tabIndex={0}>
        <table>
          <caption>Demo {title.toLowerCase()}</caption>
          <thead>
            <tr>
              {heads.map((h) => (
                <th scope="col" key={h}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([first, ...rest]) => (
              <tr key={first}>
                <th scope="row">{first}</th>
                {rest.map((v, i) => (
                  <td key={i}>{v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
const directories = {
  users,
  classes: Object.entries(classes),
  subjects: Object.entries(subjects),
};
function Workspace() {
  const [role, set] = useState(
    sessionStorage.getItem("examdesk:role") === "admin" ? "admin" : "teacher",
  );
  const [items, update] = useState<Exam[]>();
  const [failed, fail] = useState(false);
  function load() {
    fail(false);
    demo
      .list()
      .then(update)
      .catch(() => fail(true));
  }
  useEffect(load, []);
  if (failed)
    return (
      <p role="alert">
        Demo storage unavailable. <button onClick={load}>Retry</button>
      </p>
    );
  if (!items) return <p role="status">Loading workspace…</p>;
  return (
    <Routes>
      <Route
        path={role}
        element={
          <Layout
            role={role}
            switchRole={(r) => {
              sessionStorage.setItem("examdesk:role", r);
              set(r);
            }}
          />
        }
      >
        {role === "teacher" ? (
          <>
            <Route path="dashboard" element={<Home items={items} />} />
            <Route path="exams" element={<Home items={items} all />} />
            <Route
              path="exams/:id"
              element={
                <Edit
                  items={items}
                  saved={(exam) =>
                    update((current) => [
                      exam,
                      ...current!.filter((e) => e.id !== exam.id),
                    ])
                  }
                />
              }
            />
            <Route
              path="questions"
              element={
                <List
                  title="Question Bank"
                  heads={["ID", "Question"]}
                  rows={Object.entries(bank)}
                />
              }
            />
            <Route
              path="results"
              element={
                <List
                  title="Results"
                  heads={["Exam", "Class", "Submitted", "Average"]}
                  rows={results}
                />
              }
            />
          </>
        ) : (
          <>
            <Route
              path="dashboard"
              element={
                <>
                  <h1>Admin dashboard</h1>
                  <p>Review your academic directories.</p>
                  {admin.slice(1).map(([path, name, Icon]) => (
                    <section key={path}>
                      <Link
                        className="record"
                        to={path === "dashboard" ? "." : "/admin/" + path}
                      >
                        <i>
                          <Icon />
                        </i>
                        <div className="grow">
                          <h2>{name}</h2>
                          <p>
                            {
                              Object.values(
                                directories[path as keyof typeof directories],
                              ).length
                            }{" "}
                            records
                          </p>
                        </div>
                        <ArrowRight />
                      </Link>
                    </section>
                  ))}
                </>
              }
            />
            {admin.slice(1).map(([path, name]) => (
              <Route
                key={path}
                path={path}
                element={
                  <List
                    title={name}
                    heads={path === "users" ? ["Name", "Role"] : ["ID", "Name"]}
                    rows={directories[path as keyof typeof directories]}
                  />
                }
              />
            ))}
          </>
        )}
      </Route>
      <Route
        path="*"
        element={<Navigate replace to={"/" + role + "/dashboard"} />}
      />
    </Routes>
  );
}
function Edit({ items, saved }: { items: Exam[]; saved: (e: Exam) => void }) {
  const { id } = useParams();
  const exam = items.find((e) => e.id === id);
  if (!exam && id !== "new")
    return <Link to="/teacher/exams">Exam unavailable. Return to exams</Link>;
  return (
    <Editor
      key={id}
      exam={exam}
      service={demo}
      saved={saved}
      {...{ classes, subjects, bank, simulate }}
    />
  );
}
export function Demo() {
  return (
    <BrowserRouter>
      <Workspace />
    </BrowserRouter>
  );
}
