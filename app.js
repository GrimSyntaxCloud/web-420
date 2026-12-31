/*
============================================
 Title: macias-composer.js
 Author: Andres Macias
 Date:   9/4/22
 Description: contains schema for composer
===========================================
*/


const express = require('express');
const swaggerUi = require('swagger-ui-express');
const mongoose = require('mongoose');

const app = express();
app.disable('x-powered-by');
app.use(express.urlencoded({extended: false}));
app.use(express.json());
const openapiSpecification = require('./docs/team-openapi.json');
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapiSpecification));
// Keep the original team-only entry point; the other exercises remain separate modules.
app.use('/api', require('./routes/macias-team-routes'));

async function start() {
    if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI must be set in the server environment.');
    await mongoose.connect(process.env.MONGODB_URI);
    app.listen(process.env.PORT || 3000, '127.0.0.1', () => console.log('Local coursework API listening'));
}

if (require.main === module) start().catch(() => {
    console.error('Startup failed. Check local server configuration.');
    process.exitCode = 1;
});
module.exports = app;
