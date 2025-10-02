// config/db.js

const sql = require('mssql');

// This line correctly imports the config.js file located in the SAME directory (config/)
// You MUST ensure config/config.js now exists.
const config = require('./config'); 

// The main function to establish the database connection
async function connectDB() {
    try {
        const pool = await sql.connect(config);
        
        console.log("✅ Connected to MSSQL successfully!");
        
        // The pool is returned, allowing it to be used for executing queries later.
        return pool; 
        
    } catch (err) {
        console.error("❌ Database Connection Failed! Details:", err.message);
        
        // Terminate the application if the database connection fails on startup
        process.exit(1); 
    }
}

// Export the connection function and the mssql object
module.exports = {
    connectDB, 
    sql 
};