const express = require("express");
const Hub = require("../models/Hub");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");

const router = express.Router();

// Get all hubs
router.get("/", async (req, res, next) => {
    try {
        const hubs = await Hub.find();

        res.json({
            success: true,
            hubs
        });

    } catch (error) {
        next(error);
    }
});

// Toggle hub operational status
router.patch("/:id",
    authGuard,
    authorize("agent"),
    async (req, res, next) => {
        try {
            const hub = await Hub.findById(req.params.id);

            if (!hub) {
                return res.status(404).json({
                    success: false,
                    message: "Hub not found"
                });
            }

            hub.isOperational = !hub.isOperational;

            await hub.save();

            res.json({
                success: true,
                hub
            });

        } catch (error) {
            next(error);
        }
    }
);

module.exports = router;