const express = require("express");
const crypto = require("crypto");

const Parcel = require("../models/Parcel");
const Hub = require("../models/Hub");
const Customer = require("../models/Customer");

const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateParcel = require("../middleware/validateParcel");

const parcelEvents = require("../events/parcelEvents");

const router = express.Router();

const FLOW = [
    "booked",
    "in-transit",
    "out-for-delivery",
    "delivered"
];

// 1. Book a parcel
router.post("/",
    authGuard,
    authorize("customer"),
    validateParcel,
    async (req, res, next) => {
        try {
            const {
                originHubId,
                destinationCity,
                weightKg,
                serviceType
            } = req.body;

            const hub = await Hub.findById(originHubId);

            if (!hub || !hub.isOperational) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid or non-operational hub"
                });
            }

            const customer = await Customer.findById(req.user.id);

            if (!customer) {
                return res.status(401).json({
                    success: false,
                    message: "Customer not found"
                });
            }

            let charge = 50 + 20 * weightKg;

            if (serviceType === "express") {
                charge *= 1.5;
            }

            charge = Math.round(charge);

            const trackingId = "SP" + Date.now() +
                crypto.randomBytes(3).toString("hex");

            const parcel = await Parcel.create({
                trackingId,
                customerId: req.user.id,
                originHubId,
                destinationCity,
                weightKg,
                serviceType,
                charge,
                status: "booked"
            });

            // Emit event after successful database insertion
            parcelEvents.emit("parcel-booked", {
                trackingId: parcel.trackingId,
                destinationCity: parcel.destinationCity,
                email: customer.email
            });

            // Respond without waiting for notification
            res.status(201).json({
                success: true,
                trackingId: parcel.trackingId,
                parcel
            });

        } catch (error) {
            next(error);
        }
    }
);

// 2. Get logged-in customer's parcels
router.get("/my",
    authGuard,
    authorize("customer"),
    async (req, res, next) => {
        try {
            const parcels = await Parcel.find({
                customerId: req.user.id
            })
                .sort({ createdAt: -1 })
                .populate("originHubId", "name city");

            res.json({
                success: true,
                parcels
            });

        } catch (error) {
            next(error);
        }
    }
);

// 3. Cancel parcel
router.patch("/:id/cancel",
    authGuard,
    async (req, res, next) => {
        try {
            const parcel = await Parcel.findOne({
                trackingId: req.params.id
            });

            if (!parcel) {
                return res.status(404).json({
                    success: false,
                    message: "Parcel not found"
                });
            }

            if (parcel.customerId.toString() !== req.user.id) {
                return res.status(403).json({
                    success: false,
                    message: "You are not the parcel owner"
                });
            }

            const updated = await Parcel.findOneAndUpdate(
                {
                    _id: parcel._id,
                    status: "booked"
                },
                {
                    $set: { status: "cancelled" }
                },
                {
                    new: true,
                    runValidators: true
                }
            ).populate("originHubId", "name city");

            if (!updated) {
                return res.status(400).json({
                    success: false,
                    message: "Only booked parcels can be cancelled"
                });
            }

            res.json({
                success: true,
                parcel: updated
            });

        } catch (error) {
            next(error);
        }
    }
);

// 4. Agent updates parcel status
router.patch("/:id/status",
    authGuard,
    authorize("agent"),
    async (req, res, next) => {
        try {
            const { status } = req.body;

            const parcel = await Parcel.findOne({
                trackingId: req.params.id
            });

            if (!parcel) {
                return res.status(404).json({
                    success: false,
                    message: "Parcel not found"
                });
            }

            const currentIndex = FLOW.indexOf(parcel.status);
            const nextIndex = FLOW.indexOf(status);

            if (
                currentIndex === -1 ||
                nextIndex === -1 ||
                nextIndex !== currentIndex + 1
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid status transition"
                });
            }

            const updated = await Parcel.findOneAndUpdate(
                {
                    _id: parcel._id,
                    status: parcel.status
                },
                {
                    $set: { status }
                },
                {
                    new: true,
                    runValidators: true
                }
            );

            if (!updated) {
                return res.status(400).json({
                    success: false,
                    message: "Parcel status has already changed"
                });
            }

            res.json({
                success: true,
                parcel: updated
            });

        } catch (error) {
            next(error);
        }
    }
);

module.exports = router;