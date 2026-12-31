/*
============================================
 Title: macias-session-routes.js
 Author: Andres Macias
 Date:   9/18/22
 Description: session API - routes for user
===========================================
*/

let express = require('express');
let router = express.Router();
let User = require('../models/macias-user');
let bcrypt = require('bcryptjs');

let saltRounds = 10;

/**
* @openapi
* /api/signup:
*   post:
*       summary: Creates a new user object
*       Description: Api for adding user object
*       requestBody:
*               description: Users information
*               content:
*                   application/json:
*                       schema:
*                           required:
*                               - userName
*                               - password
*                               - emailAddress
*                           properties:
*                               userName:
*                                   type: string
*                               password:
*                                   type: string
*                               emailAddress:
*                                   type: string
*       responses:
*           '200':
*               description: Registered User
*           '401': 
*               description: Username is already in use
*           '500':
*               description: Server Exception
*           '501':
*               description: MongoDB Exception
*/
router.post('/signup', async (req, res) => {
    try {
        const { userName, password, emailAddress } = req.body;
        if ([userName, password, emailAddress].some(v => typeof v !== 'string' || !v.trim()) ||
            Buffer.byteLength(password) > 72) return res.status(400).json({message: 'Invalid credentials'});
        if (await User.findOne({userName})) return res.status(401).json({message: 'Username already exists'});
        await User.create({userName, password: await bcrypt.hash(password, saltRounds), emailAddress});
        res.status(200).json({message: 'User registered'});
    } catch (error) {
        const invalid = ['CastError', 'ValidationError'].includes(error.name);
        res.status(invalid ? 400 : 500).json({ message: invalid ? 'Invalid request' : 'Server exception' });
    }
});

/**
* @openapi
* /api/login:
*   post:
*       summary: logs in
*       Description: Api for logging in
*       requestBody:
*               description: Users information
*               content:
*                   application/json:
*                       schema:
*                           required:
*                               - userName
*                               - password
*                           properties:
*                               userName:
*                                   type: string
*                               password:
*                                   type: string
*       responses:
*           '200':
*               description: User logged in
*           '401': 
*               description: Invalid username and/or password
*           '500':
*               description: Server Exception
*           '501':
*               description: MongoDB Exception
*/
router.post('/login', async (req, res) => {
    try {
        const { userName, password } = req.body;
        if (typeof userName !== 'string' || typeof password !== 'string' ||
            Buffer.byteLength(password) > 72) return res.status(400).json({message: 'Invalid credentials'});
        const user = await User.findOne({userName});
        if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({message: 'Invalid username and/or password'});
        res.json({message: 'User logged in'});
    } catch (error) {
        const invalid = ['CastError', 'ValidationError'].includes(error.name);
        res.status(invalid ? 400 : 500).json({ message: invalid ? 'Invalid request' : 'Server exception' });
    }
});

module.exports = router;
