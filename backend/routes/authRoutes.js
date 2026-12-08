const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Customer = require("../models/Customer");

const router = express.Router();

// Register customer
router.post("/register", async (req, res, next) => {
    try {
        const { name, email, password, phone } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Required fields are missing"
            });
        }

        const existing = await Customer.findOne({
            email: email.toLowerCase()
        });

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const customer = await Customer.create({
            name,
            email,
            password: hashedPassword,
            phone,
            role: "customer"
        });

        res.status(201).json({
            success: true,
            message: "Registration successful",
            customer: {
                id: customer._id,
                name: customer.name,
                email: customer.email,
                role: customer.role
            }
        });

    } catch (error) {
        next(error);
    }
});

// Login customer or agent
router.post("/login", async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password required"
            });
        }

        const customer = await Customer.findOne({
            email: email.toLowerCase()
        }).select("+password");

        if (!customer ||
            !(await bcrypt.compare(password, customer.password))) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                id: customer._id.toString(),
                role: customer.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.json({
            success: true,
            token,
            customer: {
                id: customer._id,
                name: customer.name,
                email: customer.email,
                role: customer.role
            }
        });

    } catch (error) {
        next(error);
    }
});

module.exports = router;