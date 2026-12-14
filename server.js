import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const { MONGO_URI, JWT_SECRET, PORT = 5000 } = process.env;

const User = mongoose.model("User", new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
}));

const Student = mongoose.model("Student", new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  rollNo: { type: String, required: true, unique: true, trim: true },
  course: { type: String, required: true },
  semester: { type: Number, min: 1, max: 8, required: true },
  attendance: { type: Number, min: 0, max: 100, default: 0 },
  marks: { type: Number, min: 0, max: 100, default: 0 },
}, { timestamps: true }));

const app = express();
app.use(cors({ origin: "http://localhost:5173" }), express.json());

const token = (u) => jwt.sign({ id: u._id }, JWT_SECRET, { expiresIn: "1d" });

// Only the first account can be created: it is the admin.
app.post("/api/register", async (req, res) => {
  if (await User.exists({})) return res.status(403).json({ message: "Admin already exists. Please log in." });
  const { email, password } = req.body;
  if (!email || String(password).length < 6)
    return res.status(400).json({ message: "Enter an email and a password of 6+ characters." });
  const user = await User.create({ email, password: await bcrypt.hash(String(password), 10) });
  res.status(201).json({ token: token(user) });
});

app.post("/api/login", async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email).toLowerCase() });
  if (!user || !(await bcrypt.compare(String(req.body.password), user.password)))
    return res.status(401).json({ message: "Wrong email or password." });
  res.json({ token: token(user) });
});

app.use("/api/students", (req, res, next) => {
  try {
    jwt.verify(req.headers.authorization?.split(" ")[1], JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Please log in again." });
  }
});

app.get("/api/students", async (req, res) =>
  res.json(await Student.find().sort({ rollNo: 1 })));
app.post("/api/students", async (req, res) =>
  res.status(201).json(await Student.create(req.body)));
app.put("/api/students/:id", async (req, res) => {
  const s = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  s ? res.json(s) : res.status(404).json({ message: "Student not found." });
});
app.delete("/api/students/:id", async (req, res) => {
  await Student.findByIdAndDelete(req.params.id);
  res.status(204).end();
});

app.use((err, req, res, next) =>
  res.status(400).json({ message: err.code === 11000 ? "That roll number already exists." : err.message }));

await mongoose.connect(MONGO_URI);
app.listen(PORT, () => console.log(`API on http://localhost:${PORT}`));
