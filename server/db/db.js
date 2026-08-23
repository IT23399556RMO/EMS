import mongoose from "mongoose";

const connectToDatabase = async () => {
    try {
        if (!process.env.MONGODB_URL) {
            throw new Error("MONGODB_URL is not defined. Check your .env file.");
        }
        await mongoose.connect(process.env.MONGODB_URL, { 
            useNewUrlParser: true, 
            useUnifiedTopology: true 
        });
        console.log("Connected to MongoDB successfully!");
    } catch (error) {
        console.error("Database connection error:", error);
        process.exit(1);
    }
};

export default connectToDatabase;