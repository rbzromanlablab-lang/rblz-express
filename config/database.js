const mongoose = require("mongoose");
const dns = require("node:dns");

const connectDB = async ()=> {
    try{
        // Some networks refuse SRV lookups through their default DNS server.
        // Keep this configurable so Render/local environments can override it.
        const dnsServers = (process.env.DNS_SERVERS || "1.1.1.1,1.0.0.1")
            .split(",")
            .map(server => server.trim())
            .filter(Boolean);
        if (dnsServers.length) dns.setServers(dnsServers);

        await mongoose.connect(process.env.MONGO_URI, {
            // Avoid networks that resolve Atlas nodes to an unreachable IPv6 path.
            family: 4,
            serverSelectionTimeoutMS: 15000
        });
        console.log("Connected to MongoDB");
    }catch(error){
        console.error("Database connection failed!", error.message);
        process.exit(1);
    }
}

module.exports = connectDB;
