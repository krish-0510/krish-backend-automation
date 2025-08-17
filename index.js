#!/usr/bin/env node

/**
 * krish-backend CLI
 * Usage: krish-backend [project-name]
 * Default project-name: backend-init
 */

const { execSync } = require('child_process');
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');

const DEFAULT_NAME = 'backend';
const INSTALL_DEPS = [
  'axios',
  'bcrypt',
  'cookie-parser',
  'cors',
  'dotenv',
  'express',
  'express-validator',
  'jsonwebtoken',
  'mongoose',
  'socket.io'
];

function run(cmd, opts = {}) {
  console.log(`> ${cmd}`);
  execSync(cmd, { stdio: 'inherit', ...opts });
}

async function writeIfNotExists(filePath, content) {
  await fsp.mkdir(path.dirname(filePath), { recursive: true });
  if (!fs.existsSync(filePath)) {
    await fsp.writeFile(filePath, content, 'utf8');
    console.log(`created: ${filePath}`);
  } else {
    console.log(`skipped (exists): ${filePath}`);
  }
}

async function main() {
  try {
    const targetArg = process.argv[2] || DEFAULT_NAME;
    const target = path.resolve(process.cwd(), targetArg);

    if (fs.existsSync(target) && fs.readdirSync(target).length > 0) {
      console.error(`Error: target folder "${targetArg}" already exists and is not empty. Aborting.`);
      process.exit(1);
    }

    await fsp.mkdir(target, { recursive: true });
    console.log(`\nCreated folder: ${targetArg}\n`);

    // npm init -y inside project
    run('npm init -y', { cwd: target });

    // install dependencies
    const deps = INSTALL_DEPS.join(' ');
    run(`npm install ${deps}`, { cwd: target });

    // dev dependency nodemon
    run(`npm install -D nodemon`, { cwd: target });

    // create empty folders
    const folders = ['db', 'models', 'routes', 'controllers', 'middlewares'];
    for (const f of folders) {
      await fsp.mkdir(path.join(target, f), { recursive: true });
      console.log(`created folder: ${path.join(targetArg, f)}`);
    }

    // files content
    const envContent = `PORT=YOUR_PORT
DB_CONNECT=your_mongo_connection_string_here
JWT_SECRET=my_jwt_secret
`;

    const gitignoreContent = `.env
node_modules
`;

    const dbJs = `const mongoose = require('mongoose');

function connectToDb() {
    mongoose.connect(process.env.DB_CONNECT)
        .then(() => {
            console.log('connected to db');
        })
        .catch((err) => {
            console.log('error in db connection: ', err);
        });
}

module.exports = connectToDb;
`;

    const appJs = `const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const app = express();
const PORT = process.env.PORT || 4000;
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
    console.log(\`Server is running on port \${PORT}\`);
});
`;

    // write files in the new project
    await writeIfNotExists(path.join(target, '.env'), envContent);
    await writeIfNotExists(path.join(target, '.gitignore'), gitignoreContent);
    await writeIfNotExists(path.join(target, 'db', 'db.js'), dbJs);
    await writeIfNotExists(path.join(target, 'app.js'), appJs);

    // update target package.json scripts
    const pkgPath = path.join(target, 'package.json');
    const pkgRaw = await fsp.readFile(pkgPath, 'utf8');
    const pkg = JSON.parse(pkgRaw);
    pkg.scripts = pkg.scripts || {};
    pkg.scripts.start = 'node app.js';
    pkg.scripts.dev = 'nodemon app.js';
    pkg.main = 'app.js';
    await fsp.writeFile(pkgPath, JSON.stringify(pkg, null, 2), 'utf8');
    console.log('updated package.json scripts (start, dev)');

    console.log('\nDone. Next steps:');
    console.log(`  cd ${targetArg}`);
    console.log('  Edit YOUR_PORT and DB_CONNECT in .env');
    console.log('  Then run: npx nodemon');
    console.log('\nEnjoy 🎉');
  } catch (err) {
    console.error('Fatal error:', err);
    process.exit(1);
  }
}

main();
