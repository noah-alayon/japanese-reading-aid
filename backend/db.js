// Connection to MongoDB database to be used in server.js

import { MongoClient } from "mongodb";
import "dotenv/config";

const uri = process.env.MONGO_URI;
const client = new MongoClient(uri);

async function connectDB() {
    try {
        await client.connect();
        console.log("Connected to MongoDB");
        return client.db("japanese-reading-aid");
    }
    catch (error) {
        console.error("MongoDB connection failed:", error);
        throw error;
    }
}

export default connectDB