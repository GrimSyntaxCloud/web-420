/*
============================================
 Title: macias-person-routes.js
 Author: Andres Macias
 Date:   9/11/22
 Description: person API - routes for person
===========================================
*/

let express = require('express');
let router = express.Router();
let Person = require('../models/macias-person');

/**
* @openapi
* /api/persons:
*   get:
*       summary: returns a list of all persons
*       description: API for returning a list of persons from MongoDB Atlas
*       operationId: findAllPersons
*       responses:
*         '200':
*           description: Array of person documents
*         '500':
*           description: Server Exception
*         '501':
*           description: MongoDB Exception
*/
router.get('/persons', async (req, res) => {
    try {
        res.json(await Person.find({}));
    } catch (error) {
        const invalid = ['CastError', 'ValidationError'].includes(error.name);
        res.status(invalid ? 400 : 500).json({ message: invalid ? 'Invalid request' : 'Server exception' });
    }
});



/**
* @openapi
* /api/persons:
*   post:
*       summary: Creates a new person object
*       Description: Api for adding person object
*       requestBody:
*               description: Persons information
*               content:
*                   application/json:
*                       schema:
*                           required:
*                               - firstName
*                               - lastName
*                               - roles
*                               - dependents
*                               - birthDate
*                           properties:
*                               firstName:
*                                   type: string
*                               lastName:
*                                   type: string
*                               roles:
*                                   type: array
*                                   items:
*                                       type: object
*                                       properties:
*                                           text:
*                                               type: string
*                               dependents:
*                                   type: array
*                                   items:
*                                       type: object
*                                       properties:
*                                           firstName:
*                                               type: string
*                                           lastName:
*                                               type: string
*                               birthDate:
*                                   type: string
*       responses:
*           '200':
*               description: person added
*           '500':
*               description: Server Exception
*           '501':
*               description: MongoDB Exception
*/
router.post('/persons', async (req, res) => {
    try {
        res.json(await Person.create({
            firstName: 'Tom', lastName: 'Sampson', roles: [{text: 'guest'}],
            dependents: [{firstName: 'Susan', lastName: 'BubbleGum'}], birthDate: new Date()
        }));
    } catch (error) {
        const invalid = ['CastError', 'ValidationError'].includes(error.name);
        res.status(invalid ? 400 : 500).json({ message: invalid ? 'Invalid request' : 'Server exception' });
    }
});

module.exports = router;
