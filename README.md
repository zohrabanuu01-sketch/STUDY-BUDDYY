# Study Buddy - Student Management System (MERN)

Features: admin login (JWT), add/edit/delete students, search, average attendance and marks,
students below 75% attendance highlighted.

## Run it
Needs Node.js 20.6+ and MongoDB (local, or a MongoDB Atlas connection string).

Terminal 1:
    cd server
    npm install
    cp .env.example .env      (Windows: copy .env.example .env), then edit JWT_SECRET
    npm start

Terminal 2:
    cd client
    npm install
    npm run dev

Open http://localhost:5173 and click "Create admin account" the first time.

## API
POST /api/register, POST /api/login
GET, POST /api/students
PUT, DELETE /api/students/:id
