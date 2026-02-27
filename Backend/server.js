import dotenv from "dotenv";
dotenv.config();

import express from "express";
import mongoose from "mongoose";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());

/* -----------------------
   MongoDB Connection
----------------------- */
mongoose.connect(process.env.MONGO_URL)
    .then(() => console.log("MongoDB Atlas Connected"))
    .catch(err => {
        console.error("MongoDB connection error:", err);
        process.exit(1);
    });

/* -----------------------
   Schema & Model
----------------------- */
const noticeSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    content: {
        type: String,
        required: true,
        trim: true
    },
    important: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

const Notice = mongoose.model("Notice", noticeSchema);

/* -----------------------
   ROUTES
----------------------- */

// READ ALL
app.get("/api/notices", async (req, res) => {
    try {
        const notices = await Notice.find().sort({ createdAt: -1 });
        res.json(notices);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// CREATE
app.post("/api/notices", async (req, res) => {
    try {
        const { title, content } = req.body;

        if (!title || !content) {
            return res.status(400).json({ message: "Title and Content are required" });
        }

        const newNotice = await Notice.create({
            title: title.trim(),
            content: content.trim()
        });

        res.status(201).json(newNotice);

    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// UPDATE
app.put("/api/notices/:id", async (req, res) => {
    try {
        const notice = await Notice.findById(req.params.id);

        if (!notice) {
            return res.status(404).json({ message: "Notice not found" });
        }

        const { title, content, important } = req.body;

        if (title !== undefined) notice.title = title.trim();
        if (content !== undefined) notice.content = content.trim();
        if (important !== undefined) notice.important = important;

        await notice.save();
        res.json(notice);

    } catch (error) {
        res.status(400).json({ message: "Invalid ID" });
    }
});

// DELETE
app.delete("/api/notices/:id", async (req, res) => {
    try {
        const deleted = await Notice.findByIdAndDelete(req.params.id);

        if (!deleted) {
            return res.status(404).json({ message: "Notice not found" });
        }

        res.json({ message: "Deleted successfully" });

    } catch (error) {
        res.status(400).json({ message: "Invalid ID" });
    }
});

/* -----------------------
   SERVER START
----------------------- */
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});