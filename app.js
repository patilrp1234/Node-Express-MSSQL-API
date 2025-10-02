// app.js (or server.js)

const express = require('express');
const bodyParser = require('body-parser'); // Middleware for parsing request bodies
require('dotenv').config(); // Load environment variables from .env file

// Import database connection and routes
const { connectDB } = require('./config/db'); 
const userRoutes = require('./routes/userRoutes'); // Import the user routes module

// --- Initialization ---
const app = express();
// Use the PORT from environment variables, or default to 5000
const PORT = process.env.PORT || 5000;

// --- Middleware ---
// Allows the app to parse JSON data sent in request body (for POST/PUT)
app.use(bodyParser.json()); 
// Allows the app to parse form data
app.use(bodyParser.urlencoded({ extended: true }));

// --- Route Mounting ---
// All routes defined in userRoutes.js will be accessed via the /api/users base path
app.use('/api/users', userRoutes);

// --- Database Connection and Server Start ---
async function startApp() {
    try {
        // 1. Establish the database connection pool before starting the server
        await connectDB(); 
        
        // 2. Start the Express server
        app.listen(PORT, () => {
            console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
            console.log(`API Endpoints available at http://localhost:${PORT}/api/users`);
        });
    } catch (error) {
        console.error("Critical failure during startup:", error);
        // Exit the process if the database connection fails
        process.exit(1); 
    }
}

// Execute the async function to start the application
startApp();