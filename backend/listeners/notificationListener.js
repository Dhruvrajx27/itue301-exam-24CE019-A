const parcelEvents = require("../events/parcelEvents");

parcelEvents.on("parcel-booked", async (data) => {
    try {
        console.log(
            `[${new Date().toISOString()}] [NOTIFY] Start: ${data.trackingId}`
        );

        // Simulate SMS notification delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        console.log(
            `[${new Date().toISOString()}] [NOTIFY] Done: ${data.trackingId}`
        );

        console.log(
            `Notification simulated for ${data.email}, destination: ${data.destinationCity}`
        );

    } catch (error) {
        console.error("[NOTIFY] Error:", error.message);
    }
});