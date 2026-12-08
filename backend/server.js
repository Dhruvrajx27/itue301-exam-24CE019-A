const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

require("dotenv").config();

// Register notification listener
require("./listeners/notificationListener");

const requestLogger = require("./middleware/requestLogger");

const authRoutes = require("./routes/authRoutes");
const hubRoutes = require("./routes/hubRoutes");
const parcelRoutes = require("./routes/parcelRoutes");

const app = express();

app.use(requestLogger);
app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("SwiftParcel API is running");
});

// API routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/hubs", hubRoutes);
app.use("/api/v1/parcels", parcelRoutes);

// Unknown route handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Global error handler
app.use((err, req, res, next) => {

    if (err.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: Object.values(err.errors)
                .map(e => e.message).join(", ")
        });
    }

    if (err.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "Duplicate record already exists"
        });
    }

    if (err.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid ID"
        });
    }

    if (err.status === 400) {
        return res.status(400).json({
            success: false,
            message: "Invalid request"
        });
    }

    console.error(err.message);

    res.status(500).json({
        success: false,
        message: "Internal server error"
    });
});

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully");

        app.listen(process.env.PORT, () => {
            console.log(
                "Server running on port " + process.env.PORT
            );
        });
    })
    .catch(err => {
        console.error("MongoDB error:", err.message);
    });