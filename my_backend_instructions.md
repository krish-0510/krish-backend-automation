step 1: backend initialisation
1) mkdir backend
2) npm init -y
3) npm i axios bcrypt cookie-parser cors dotenv express express-validator jsonwebtoken mongoose socket.io
4) create .env file having PORT = 4000, DB_CONNECT = mongoose connection string, JWT_SECRET=my_jwt_secret
4) mkdir db => db.js file with mongoose connection code =>
const mongoose = require('mongoose');

function connectToDb() {
    mongoose.connect(process.env.DB_CONNECT).then(() => {
        console.log('connected to db')
    }).catch((err) => {
        console.log('error in db connection: ', err);
    })
}

module.exports = connectToDb;
5) app.js file in backend folder => basic code => 
const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const app = express();
const PORT = process.env.PORT;
const cors = require('cors');
const cookieParser = require('cookie-parser');

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());


// CONNECTION TO DATABASE
const connectToDb = require('./db/db');
connectToDb();


app.get('/', (req, res) => {
    res.send('hello world');
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
})

only create these following folders (empty)
6) mkdir models
7) mkdir routes
8) mkdir controllers
9) mkdir middlewares

create a gitignore file but dont publish to github
10) .gitignore file => .env node_modules
