
// 1. Initialise Express
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const PORT = 5000;

// 2. Middleware
app.use(express.json());

app.use(cors({
    origin: "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"]
}));

// 3. Connect to MongoDB
mongoose.connect("mongodb://localhost:27017/Taskmanagement")
.then(() => {
    console.log("MongoDB connected successfully!");

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
})
.catch(err => console.log("MongoDB Error:", err));

// 4. Create Task Schema
const taskSchema = new mongoose.Schema({
    title: String,
    description: String,
    status: String,
    priority: String,
    dueDate: Date
}, {
    timestamps: true
});

// 5. Create Task Model
const Task = mongoose.model("Task", taskSchema);

// 6. Health Check
app.get("/", (req, res) => {
    res.status(200).send(
        "Task Management app is running successfully with MongoDB."
    );
});

// 7. CREATE TASK - POST
app.post("/tasks", async (req, res) => {
    try {
        const task = new Task(req.body);
        const result = await task.save();

        res.status(201).json({
            message: "Task created successfully",
            data: result
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to create task",
            error: error.message
        });
    }
});

// 8. READ ALL TASKS - GET
app.get("/tasks", async (req, res) => {
    try {
        const output = await Task.find();

        res.status(200).json({
            message: "Tasks fetched successfully",
            data: output
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch tasks",
            error: error.message
        });
    }
});

// 9. READ TASK BY ID - GET
app.get("/tasks/:id", async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task fetched successfully",
            data: task
        });

    } catch (error) {
        res.status(400).json({
            message: "Invalid task ID",
            error: error.message
        });
    }
});

// 10. DELETE TASK BY ID
app.delete("/tasks/:id", async (req, res) => {
    try {
        const result = await Task.findByIdAndDelete(req.params.id);

        if (!result) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to delete task",
            error: error.message
        });
    }
});

// 11. UPDATE TASK USING PATCH
app.patch("/tasks/:id", async (req, res) => {
    try {
        const updatedTask = await Task.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );

        if (!updatedTask) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task updated successfully",
            data: updatedTask
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to update task",
            error: error.message
        });
    }
});

// 12. UPDATE TASK USING PUT
app.put("/tasks/:id", async (req, res) => {
    try {
        const updatedTask = await Task.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );

        if (!updatedTask) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.status(200).json({
            message: "Task updated successfully",
            data: updatedTask
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to update task",
            error: error.message
        });
    }
});

// 13. GET TASKS BY STATUS
app.get("/tasksbyStatus", async (req, res) => {
    try {
        const status = req.query.status;

        if (!status) {
            return res.status(400).json({
                message: "Missing status parameter"
            });
        }

        const result = await Task.find({ status: status });

        res.status(200).json(result);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 14. GET TASKS BY PRIORITY
app.get("/tasksbyPriority", async (req, res) => {
    try {
        const priority = req.query.priority;

        if (!priority) {
            return res.status(400).json({
                message: "Missing priority parameter"
            });
        }

        const result = await Task.find({ priority: priority });

        res.status(200).json(result);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 15. SORT TASKS
app.get("/tasksSort", async (req, res) => {
    try {
        let tasks;

        if (req.query.sort === "latest") {
            tasks = await Task.find().sort({ createdAt: -1 });
        } 
        else if (req.query.sort === "oldest") {
            tasks = await Task.find().sort({ createdAt: 1 });
        } 
        else {
            return res.status(400).json({
                message: "Use sort=latest or sort=oldest"
            });
        }

        res.status(200).json(tasks);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 16. COUNT TASKS
app.get("/tasksStats", async (req, res) => {
    try {
        const output = await Task.countDocuments();

        res.status(200).json({
            totalTasks: output
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 17. LIMIT AND SKIP TASKS
app.get("/tasksLimit", async (req, res) => {
    try {
        const limit = Math.min(
            Math.max(Number(req.query.limit) || 5, 1),
            100
        );

        const skip = Math.max(Number(req.query.skip) || 0, 0);

        const tasks = await Task.find()
            .skip(skip)
            .limit(limit);

        res.status(200).json(tasks);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});
