const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const express = require('express');
const app = require('../app');
const Team = require('../models/macias-team');
const Customer = require('../models/macias-customer');
const User = require('../models/macias-user');
let server, fixtures, origin;

before(async () => {
    fixtures = await MongoMemoryServer.create({ instance: { ip: '127.0.0.1' } });
    const url = fixtures.getUri('web420_fixture');
    assert.match(url, /^mongodb:\/\/127\.0\.0\.1:/);
    await mongoose.connect(url);
    const all = express();
    all.use('/historical', app);
    all.use(express.json());
    for (const name of ['composer','person','node-shopper','session']) {
        all.use('/exercise', require('../routes/macias-'+name+'-routes'));
    }
    server = all.listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));
    origin = 'http://127.0.0.1:' + server.address().port;
});
after(async () => {
    if (server) await new Promise(resolve => server.close(resolve));
    await mongoose.disconnect();
    if (fixtures) await fixtures.stop();
});
async function request(p, status=200, method='GET', body) {
    const r = await fetch(origin+p, {method, headers: {'Content-Type':'application/json'}, ...(body && {body: JSON.stringify(body)})});
    assert.equal(r.status,status, p);
    return r.json();
}
test('Team-only application, Swagger, and actual CRUD behavior', async () => {
    const team = await Team.create({name:'Fixture',mascot:'Owl'});
    const id=team.id;
    const doc=await fetch(origin+'/historical/api-docs/');
    assert.equal(doc.status,200);
    assert.match(await doc.text(),/Swagger UI/);
    assert.equal((await request('/historical/api/teams')).length,1);
    assert.deepEqual(await request('/historical/api/teams/'+id+'/players'),[]);
    let players=await request('/historical/api/teams/'+id+'/players',200,'POST',{firstName:'Sample',lastName:'Player',salary:100});
    assert.equal(players[0].salary,100);
    assert.equal((await request('/historical/api/teams/'+id+'/players'))[0].firstName,'Sample');
    await request('/historical/api/teams/invalid/players',400);
    await request('/historical/api/teams/'+id,200,'DELETE');
    await request('/historical/api/teams/'+id+'/players',404);
});
test('Preserved composer and people exercises', async () => {
    const c=await request('/exercise/composers',200,'POST',{firstName:'Fixture',lastName:'Composer'});
    assert.equal((await request('/exercise/composers/'+c._id)).firstName,'Fixture');
    assert.equal((await request('/exercise/composers/'+c._id,200,'PUT',{firstName:'Changed',lastName:'Composer'})).firstName,'Changed');
    await request('/exercise/composers/'+c._id,200,'DELETE');
    await request('/exercise/composers/'+c._id,404);
    const person=await request('/exercise/persons',200,'POST',{});
    assert.equal(person.firstName,'Tom');
    assert.equal((await request('/exercise/persons')).length,1);
});
test('Customer invoice exercise uses requested fixture only', async () => {
    await request('/exercise/customers',200,'POST',{});
    await Customer.create({userName:'FixtureOther'});
    const invoices=await request('/exercise/customers/Bwilliams/invoices',200,'POST',{subtotal:10,tax:1,name:'Sample',price:10,quantity:1});
    assert.equal(invoices[0].subtotal,10);
    assert.equal((await request('/exercise/customers/Bwilliams/invoices')).length,1);
    assert.deepEqual(await request('/exercise/customers/FixtureOther/invoices'),[]);
    await request('/exercise/customers/Missing/invoices',404);
});
test('Preserved signup/login with no plaintext or hash response', async () => {
    const fixture={userName:'synthetic',password:'OnlyFixture123',emailAddress:'synthetic@example.invalid'};
    const response=await request('/exercise/signup',200,'POST',fixture);
    assert.equal(response.password,undefined);
    const user=await User.findOne({userName:fixture.userName});
    assert.notEqual(user.password,fixture.password);
    await request('/exercise/signup',401,'POST',fixture);
    await request('/exercise/login',200,'POST',fixture);
    await request('/exercise/login',401,'POST',{...fixture,password:'wrong'});
    await request('/exercise/login',400,'POST',{userName:{'$ne':null},password:fixture.password});
});
