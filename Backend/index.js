import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import bodyParser from "body-parser";
import cors from "cors";

import users from './users.js';
import db from '../Controllers/controller.js';

const app = express();
const PORT = 3000;
const JWT_SECRET = "your_jwt_secret"; // Use a strong, secure key in production

app.use(cors());
app.use(bodyParser.json());
app.use(
  bodyParser.urlencoded({
    extended: true,
  })
)

// Middleware: Verify Token
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ message: "Unauthorized" });

  const token = authHeader.split(" ")[1];
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Invalid token" });
    req.user = user;
    next();
  });
};

// Routes
app.post("/signIn", async (req, res) => {
  const { email, password } = req.body;
  const user = users.find((u) => u.email === email);
  if (!user) return res.status(404).json({ message: "User not found" });

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) return res.status(400).json({ message: "Invalid credentials" });

  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "1h" });
  res.status(200).json({ token });
});

app.get("/protected", verifyToken, (req, res) => {
  res.status(200).json({ message: "Protected data accessed", user: req.user });
});


app.get('/', verifyToken, (request, response) => {
  response.json({ info: 'Node.js, Express, and Postgres API' })
});
app.get('/users', verifyToken, db.getUsers);
app.get('/users/:id', verifyToken, db.getUserById);
app.post('/users', verifyToken, db.createUser);
app.put('/users/:id', verifyToken, db.updateUser);
app.delete('/users/:id', verifyToken, db.deleteUser);


app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`)
);