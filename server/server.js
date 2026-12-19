require("dotenv").config();
const documentRoutes = require("./routes/documentRoutes");
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const chatRoutes = require("./routes/chatRoutes");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const app = express();

// Middleware
app.use(express.json());

app.use(cookieParser());

app.use(
    cors({
        origin: process.env.CLIENT_URL,
        credentials: true
    })
);
// Routes
app.use("/auth", authRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("LegalLence API is running");
});
app.use("/documents", documentRoutes);
app.use("/documents", chatRoutes);
app.use("/categories", categoryRoutes);

// Start server
const startServer = async () => {

    await connectDB();

    app.listen(process.env.PORT, () => {
        console.log(
            `Server running on port ${process.env.PORT}`
        );
    });

};

startServer();