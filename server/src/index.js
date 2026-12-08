require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());

// Schema: the shape of a todo in MongoDB
const todoSchema = new mongoose.Schema(
  {
    todo: { type: String, required: true, trim: true },
    completed: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// Send `id` instead of MongoDB's `_id`
todoSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

const Todo = mongoose.model("Todo", todoSchema);

// Passes errors from async routes to the error handler
const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);

// GET all todos (newest first)
app.get(
  "/api/todos",
  wrap(async (req, res) => {
    res.json(await Todo.find().sort({ createdAt: -1 }));
  }),
);

// POST a new todo
app.post(
  "/api/todos",
  wrap(async (req, res) => {
    const text = req.body.todo?.trim();
    if (!text) return res.status(400).json({ message: "todo is required" });
    res.status(201).json(await Todo.create({ todo: text }));
  }),
);

// PATCH: update completed
app.patch(
  "/api/todos/:id",
  wrap(async (req, res) => {
    const updated = await Todo.findByIdAndUpdate(
      req.params.id,
      { completed: req.body.completed },
      { new: true },
    );
    if (!updated) return res.status(404).json({ message: "Not found" });
    res.json(updated);
  }),
);

// DELETE a todo
app.delete(
  "/api/todos/:id",
  wrap(async (req, res) => {
    const deleted = await Todo.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Not found" });
    res.json({ id: req.params.id });
  }),
);

// Error handler
app.use((err, req, res, next) => {
  console.error(err.message);
  res
    .status(err.name === "CastError" ? 400 : 500)
    .json({ message: err.message });
});

// Connect to MongoDB first, then start listening
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(process.env.PORT, () =>
      console.log(`Server running on http://localhost:${process.env.PORT}`),
    );
  })
  .catch((err) => console.error("MongoDB connection failed:", err.message));
