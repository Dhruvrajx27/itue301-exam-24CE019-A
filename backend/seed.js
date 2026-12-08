require("dotenv").config();
const mongoose = require("mongoose");
const Hub = require("./models/Hub");

async function seed() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const hubs = [
            {
                name: "Ahmedabad Central Hub",
                city: "Ahmedabad",
                pincode: "380001",
                isOperational: true
            },
            {
                name: "Vadodara Express Hub",
                city: "Vadodara",
                pincode: "390001",
                isOperational: true
            },
            {
                name: "Rajkot Regional Hub",
                city: "Rajkot",
                pincode: "360001",
                isOperational: false
            }
        ];

        for (const hub of hubs) {
            await Hub.updateOne(
                { name: hub.name },
                { $setOnInsert: hub },
                { upsert: true, runValidators: true }
            );
        }

        console.log("Hubs inserted successfully");
        console.log(await Hub.find());

    } catch (error) {
        console.log(error.message);
    } finally {
        await mongoose.disconnect();
    }
}

seed();
