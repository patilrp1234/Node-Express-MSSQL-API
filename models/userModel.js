// models/userModel.js

const { sql } = require('../config/db');

// --- Create (POST) ---
async function createUser(name, email) {
    try {
        const pool = await sql.connect();
        const result = await pool.request()
            .input('name', sql.NVarChar(100), name)
            .input('email', sql.NVarChar(100), email)
            .query(`INSERT INTO Users (name, email) 
                    OUTPUT inserted.id, inserted.name, inserted.email, inserted.created_at
                    VALUES (@name, @email);`);
        
        // Return the newly created record
        return result.recordset[0];
    } catch (err) {
        // Re-throw the error for the controller to handle (e.g., duplicate email check)
        throw err;
    }
}

// --- Read All (GET) ---
async function findAllUsers() {
    try {
        const pool = await sql.connect();
        const result = await pool.request()
            .query('SELECT id, name, email, created_at FROM Users');
        return result.recordset;
    } catch (err) {
        throw err;
    }
}

// --- Read One (GET by ID) ---
async function findUserById(id) {
    try {
        const pool = await sql.connect();
        const result = await pool.request()
            .input('id', sql.Int, id)
            .query('SELECT id, name, email, created_at FROM Users WHERE id = @id');
        return result.recordset[0]; // Returns undefined if not found
    } catch (err) {
        throw err;
    }
}

// --- Update (PUT) ---
async function updateUser(id, name, email) {
    try {
        const pool = await sql.connect();
        
        let query = 'UPDATE Users SET ';
        const inputs = [{ name: 'id', type: sql.Int, value: id }];

        if (name) {
            query += 'name = @name, ';
            inputs.push({ name: 'name', type: sql.NVarChar(100), value: name });
        }
        if (email) {
            query += 'email = @email, ';
            inputs.push({ name: 'email', type: sql.NVarChar(100), value: email });
        }
        
        // Remove trailing comma and space and complete the query
        query = query.slice(0, -2);
        query += ' WHERE id = @id;';
        
        // Add SELECT statement to return the updated record (best practice)
        query += ' SELECT id, name, email, created_at FROM Users WHERE id = @id;';

        let request = pool.request();
        inputs.forEach(input => {
            request = request.input(input.name, input.type, input.value);
        });

        const result = await request.query(query);

        // result.recordset[0] contains the updated user data
        return result.recordset[0]; 

    } catch (err) {
        throw err;
    }
}

// --- Delete (DELETE) ---
async function deleteUser(id) {
    try {
        const pool = await sql.connect();
        const result = await pool.request()
            .input('id', sql.Int, id)
            .query('DELETE FROM Users WHERE id = @id');
            
        // Return the number of rows affected (0 or 1)
        return result.rowsAffected[0]; 
    } catch (err) {
        throw err;
    }
}

module.exports = {
    createUser,
    findAllUsers,
    findUserById,
    updateUser,
    deleteUser
};