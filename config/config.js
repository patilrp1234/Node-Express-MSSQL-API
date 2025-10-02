// config/config.js

// Load environment variables from .env file
require('dotenv').config();

const config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD, // Make sure you replaced [YOUR_SA_PASSWORD] in .env
    server: process.env.DB_SERVER, 
    database: process.env.DB_DATABASE,
    port: parseInt(process.env.DB_PORT, 10), 

    options: {
        encrypt: process.env.DB_ENCRYPT === 'true', 
        trustServerCertificate: process.env.DB_TRUST_CERTIFICATE === 'true', 
    },
    
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000 
    }
};

module.exports = config;