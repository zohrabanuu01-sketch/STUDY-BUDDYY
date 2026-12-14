import { useEffect, useState } from "react";
import { api } from "./api.js";

const empty = { name: "", rollNo: "", course: "", semester: 1, attendance: 0, marks: 0 };
const labels = { name: "Name", rollNo: "Roll no", course: "Course", semester: "Semester", attendance: "Attendance %", marks: "Marks %" };

export default function Dashboard({ logout }) {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(empty);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const run = async (fn) => {
    try { await fn(); setStudents(await api("/students")); setError(""); }
    catch (err) { setError(err.message); }
  };
  useEffect(() => { run(async () => {}); }, []);

  const submit = (e) => {
    e.preventDefault();
    run(async () => {
      const { _id, ...rest } = form;
      await api(_id ? `/students/${_id}` : "/students", _id ? "PUT" : "POST", rest);
      setForm(empty);
    });
  };

  const shown = students.filter((s) => `${s.name} ${s.rollNo} ${s.course}`.toLowerCase().includes(search.toLowerCase()));
  const avg = (key) => students.length ? Math.round(students.reduce((a, s) => a + s[key], 0) / students.length) : 0;

  return (
    <main>
      <header><h1>Study Buddy</h1><button className="plain" onClick={logout}>Log out</button></header>
      <p className="stats">
        <span><b>{students.length}</b> students</span>
        <span><b>{avg("attendance")}%</b> avg attendance</span>
        <span><b>{avg("marks")}%</b> avg marks</span>
      </p>
      <form className="entry" onSubmit={submit}>
        {Object.keys(empty).map((key) => (
          <label key={key}>{labels[key]}
            <input required value={form[key]} type={typeof empty[key] === "number" ? "number" : "text"}
              min={key === "semester" ? 1 : 0} max={key === "semester" ? 8 : 100}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          </label>
        ))}
        <button>{form._id ? "Save changes" : "Add student"}</button>
        {form._id && <button type="button" className="plain" onClick={() => setForm(empty)}>Cancel</button>}
      </form>
      <p className="error">{error}</p>
      <input placeholder="Search by name, roll no or course" value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="scroll">
        <table>
          <thead><tr>{Object.values(labels).map((l) => <th key={l}>{l}</th>)}<th>Actions</th></tr></thead>
          <tbody>
            {shown.map((s) => (
              <tr key={s._id} className={s.attendance < 75 ? "low" : ""}>
                {Object.keys(empty).map((k) => <td key={k}>{s[k]}</td>)}
                <td>
                  <button className="plain" onClick={() => setForm(Object.fromEntries(["_id", ...Object.keys(empty)].map((k) => [k, s[k]])))}>Edit</button>
                  <button className="plain" onClick={() => confirm(`Delete ${s.name}?`) && run(() => api(`/students/${s._id}`, "DELETE"))}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!shown.length && <p>No students to show. Add one using the form above.</p>}
    </main>
  );
}
