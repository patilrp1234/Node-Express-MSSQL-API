// controllers/userController.js

// Import the database connection and the mssql object
const { sql } = require('../config/db');

// --- 1. Get All Users (GET /api/users) ---
exports.getAllUsers = async (req, res) => {
    try {
        // Connect to the database pool
        const pool = await sql.connect();
        
        // Execute a query to select all records from the Users table
        const result = await pool.request().query('SELECT id, name, email, created_at FROM Users');

        // Send the users back as a JSON response
        res.status(200).json({ 
            success: true, 
            count: result.recordset.length, 
            data: result.recordset 
        });
    } catch (err) {
        console.error('Error fetching users:', err.message);
        res.status(500).json({ success: false, error: 'Server Error: Could not retrieve users.' });
    }
};

// --- 2. Get Single User (GET /api/users/:id) ---
exports.getUserById = async (req, res) => {
    try {
        const pool = await sql.connect();
        
        // Use a parameterized query to prevent SQL Injection
        const result = await pool.request()
            .input('id', sql.Int, req.params.id) // Get ID from URL parameter
            .query('SELECT id, name, email, created_at FROM Users WHERE id = @id');

        if (result.recordset.length === 0) {
            return res.status(404).json({ success: false, error: `User not found with id ${req.params.id}` });
        }

        res.status(200).json({ success: true, data: result.recordset[0] });

    } catch (err) {
        console.error('Error fetching user by ID:', err.message);
        res.status(500).json({ success: false, error: 'Server Error: Could not retrieve user.' });
    }
};

// --- 3. Create New User (POST /api/users) ---
exports.createUser = async (req, res) => {
    // Basic validation
    const { name, email } = req.body;
    if (!name || !email) {
        return res.status(400).json({ success: false, error: 'Please include both name and email.' });
    }

    try {
        const pool = await sql.connect();
        
        // Parameterized INSERT query
        const result = await pool.request()
            .input('name', sql.NVarChar(100), name)
            .input('email', sql.NVarChar(100), email)
            .query(`INSERT INTO Users (name, email) 
                    VALUES (@name, @email); 
                    SELECT SCOPE_IDENTITY() AS id, @name AS name, @email AS email;`); // Return the new user details

        // SCOPE_IDENTITY() returns the ID of the last inserted row in the current scope
        const newUserId = result.recordset[0].id;
        
        // Optionally fetch the complete new record (including created_at)
        const newUser = await pool.request()
            .input('id', sql.Int, newUserId)
            .query('SELECT id, name, email, created_at FROM Users WHERE id = @id');

        res.status(201).json({ 
            success: true, 
            data: newUser.recordset[0] 
        });

    } catch (err) {
        console.error('Error creating user:', err.message);
        // Catch specific error for duplicate email (if using SQL Server error codes)
        if (err.number === 2627) { 
            return res.status(409).json({ success: false, error: 'User with this email already exists.' });
        }
        res.status(500).json({ success: false, error: 'Server Error: Could not create user.' });
    }
};

// --- 4. Update User (PUT /api/users/:id) ---
exports.updateUser = async (req, res) => {
    // Basic validation
    const { name, email } = req.body;
    if (!name && !email) {
        return res.status(400).json({ success: false, error: 'Please provide at least a name or email to update.' });
    }

    try {
        const pool = await sql.connect();
        
        // Build the update query dynamically
        let query = 'UPDATE Users SET ';
        const inputs = [
            { name: 'id', type: sql.Int, value: req.params.id }
        ];

        if (name) {
            query += 'name = @name, ';
            inputs.push({ name: 'name', type: sql.NVarChar(100), value: name });
        }
        if (email) {
            query += 'email = @email, ';
            inputs.push({ name: 'email', type: sql.NVarChar(100), value: email });
        }
        
        // Remove trailing comma and space
        query = query.slice(0, -2);
        query += ' WHERE id = @id';

        let request = pool.request();
        inputs.forEach(input => {
            request = request.input(input.name, input.type, input.value);
        });

        const result = await request.query(query);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ success: false, error: `User not found with id ${req.params.id}` });
        }

        // Fetch the updated record
        const updatedUser = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('SELECT id, name, email, created_at FROM Users WHERE id = @id');

        res.status(200).json({ success: true, data: updatedUser.recordset[0] });

    } catch (err) {
        console.error('Error updating user:', err.message);
        if (err.number === 2627) { 
            return res.status(409).json({ success: false, error: 'Cannot update: User with this email already exists.' });
        }
        res.status(500).json({ success: false, error: 'Server Error: Could not update user.' });
    }
};

// --- 5. Delete User (DELETE /api/users/:id) ---
exports.deleteUser = async (req, res) => {
    try {
        const pool = await sql.connect();

        // Parameterized DELETE query
        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('DELETE FROM Users WHERE id = @id');

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({ success: false, error: `User not found with id ${req.params.id}` });
        }
        
        // 200 OK with no content usually indicates successful deletion
        res.status(200).json({ success: true, data: {} });

    } catch (err) {
        console.error('Error deleting user:', err.message);
        res.status(500).json({ success: false, error: 'Server Error: Could not delete user.' });
    }
};