// routes/userRoutes.js

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController'); 

// The base route for all user operations will be '/api/users' (as configured in app.js)

// Route: /api/users
router.route('/')
    // GET: /api/users - Fetch all users
    .get(userController.getAllUsers)
    // POST: /api/users - Create a new user
    .post(userController.createUser);

// Route: /api/users/:id
router.route('/:id')
    // GET: /api/users/:id - Fetch a single user by ID
    .get(userController.getUserById)
    // PUT: /api/users/:id - Update a user by ID
    .put(userController.updateUser)
    // DELETE: /api/users/:id - Delete a user by ID
    .delete(userController.deleteUser);

module.exports = router;