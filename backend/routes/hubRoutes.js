const express = require("express");
const NodeCache = require("node-cache");
const Hub = require("../models/Hub");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");

const router = express.Router();

const cache = new NodeCache({ stdTTL: 60 });

const CACHE_KEY = "hubs:all";

// Get all hubs with caching
router.get("/", async (req, res, next) => {
    try {
        const cachedHubs = cache.get(CACHE_KEY);

        if (cachedHubs !== undefined) {
            res.set("X-Cache", "HIT");

            return res.json({
                success: true,
                hubs: cachedHubs
            });
        }

        const hubs = await Hub.find().lean();

        cache.set(CACHE_KEY, hubs);

        res.set("X-Cache", "MISS");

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

            // Invalidate cache after database update
            cache.del(CACHE_KEY);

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