/*
============================================
 Title: macias-composer-routes.js
 Author: Andres Macias
 Date:   9/4/22
 Description: composer API - routes for composer
===========================================
*/

let express = require('express');
let router = express.Router();
let Composer = require('../models/macias-composer');

/**
* openapi: 3.0.0
* @openapi
* /api/composers:
*     get:
*       summary: returns a list of all composers
*       description: API for returning a list of composers from MongoDB Atlas
*       operationId: findAllComposers
*       responses:
*         '200':
*           description: Array of composer documents
*         '500':
*           description: Server Exception
*         '501':
*           description: MongoDB Exception
*/
router.get('/composers', async (req, res) => {
    try {
        res.json(await Composer.find({}));
    } catch (error) {
        const invalid = ['CastError', 'ValidationError'].includes(error.name);
        res.status(invalid ? 400 : 500).json({ message: invalid ? 'Invalid request' : 'Server exception' });
    }
});


/**
* @openapi
* /api/composers/{id}:
*     get:
*       summary: returns a composer object
*       description: API for returning a single composer object from MongoDB
*       operationId: findComposerById
*       parameters:
*         - name: id
*           description: The composer requested by the user
*           in: path
*           schema:
*             type: string
*           required: true
*       responses:
*         '200':
*           description: Composer document
*         '500':
*           description: Server Exception
*         '501':
*           description: MongoDB Exception
*/
router.get('/composers/:id', async (req, res) => {
    try {
        const composer = await Composer.findById(req.params.id);
        if (!composer) return res.status(404).json({ message: 'Composer not found' });
        res.json(composer);
    } catch (error) {
        const invalid = ['CastError', 'ValidationError'].includes(error.name);
        res.status(invalid ? 400 : 500).json({ message: invalid ? 'Invalid request' : 'Server exception' });
    }
});

/**
* @openapi
* /api/composers:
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
*                           properties:
*                               firstName:
*                                   type: string
*                               lastName:
*                                   type: string
*       responses:
*           '200':
*               description: composer added
*           '500':
*               description: Server Exception
*           '501':
*               description: MongoDB Exception
*/
router.post('/composers', async (req, res) => {
    try {
        res.json(await Composer.create({firstName: req.body.firstName, lastName: req.body.lastName}));
    } catch (error) {
        const invalid = ['CastError', 'ValidationError'].includes(error.name);
        res.status(invalid ? 400 : 500).json({ message: invalid ? 'Invalid request' : 'Server exception' });
    }
});

/**
* @openapi
* /api/composers/{id}:
*     put:
*       summary: updates the information of a composer
*       description: API for updating a single composer object from MongoDB
*       operationId: updateComposerById
*       parameters:
*         - name: id
*           in: path
*           description: Id to filter the collection by
*           required: true
*           schema:
*               type: string
*       requestBody:
*           description: composer information
*           content:
*               application/json:
*                   schema:
*                       type: object
*                       required:
*                           - firstName
*                           - lastName
*                       properties:
*                           firstName:
*                               type: string
*                           lastName:
*                               type: string
*       responses:
*         '200':
*           description: Composer document
*         '500':
*           description: Server Exception
*         '501':
*           description: MongoDB Exception
*/
router.put('/composers/:id', async (req, res) => {
    try {
        const composer = await Composer.findById(req.params.id);
        if (!composer) return res.status(401).json({ message: 'Invalid composerId' });
        composer.set({firstName: req.body.firstName, lastName: req.body.lastName});
        res.json(await composer.save());
    } catch (error) {
        const invalid = ['CastError', 'ValidationError'].includes(error.name);
        res.status(invalid ? 400 : 500).json({ message: invalid ? 'Invalid request' : 'Server exception' });
    }
});

/**
* @openapi
* /api/composers/{id}:
*     delete:
*       summary: removes a document from mongoDB
*       description: API for deleting a single composer document from MongoDB
*       operationId: deleteComposerByID
*       parameters:
*         - name: id
*           in: path
*           required: true
*           description: id of the document to remove
*           schema:
*             type: string
*       responses:
*         '200':
*           description: document removed
*         '500':
*           description: Server Exception
*         '501':
*           description: MongoDB Exception
*/

router.delete('/composers/:id', async (req, res) => {
    try {
        const composer = await Composer.findByIdAndDelete(req.params.id);
        if (!composer) return res.status(404).json({ message: 'Composer not found' });
        res.json({message: 'Composer removed'});
    } catch (error) {
        const invalid = ['CastError', 'ValidationError'].includes(error.name);
        res.status(invalid ? 400 : 500).json({ message: invalid ? 'Invalid request' : 'Server exception' });
    }
});


module.exports = router;
