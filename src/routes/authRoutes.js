import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
// import { db } from '../db.js';
import db from "../db.js";

const router = express.Router();

// register a new user
router.post("/register", async (req, res) => {
  const { username, password } = req.body;

  const hashedPassword = bcrypt.hashSync(password, 8);
  try {
    const insertUser = db.prepare(
      `INSERT INTO users (username, password) VALUES (?, ?)`
    );
    const result = insertUser.run(username, hashedPassword);
    const defaultTodo =
      "Welcome to your todo list! Click here to edit or delete this task.";
    const insertTodo = db.prepare(
      `INSERT INTO posts (user_id, task) VALUES (?, ?)`
    );
    insertTodo.run(result.lastInsertRowid, defaultTodo);
    // res.status(201).send({ id: result.lastInsertRowid, username });
    //  // create a token 
     const token = jwt.sign({ id: result.lastInsertRowid }, process.env.JWT_SECRET, { expiresIn: '2h' });
     res.json({ token });
  } catch (err) {
    console.log(err);
    res.sendStatus(503);
  }
});



router.post("/login", async (req, res) => {
    const { username, password } = req.body;
    try {
        const getUser = db.prepare(`SELECT * FROM users WHERE username = ?`);
        const user = getUser.get(username);
        if (!user) {
        return res.status(404).send("User not found");
        }
        const passwordIsValid = bcrypt.compareSync(password, user.password);
        if (!passwordIsValid) {
        return res.status(401).send("Invalid Password");
        }
        // create a token 
        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '24h' });
        res.json({ token });
        // res.status(200).send({ id: user.id, username: user.username });
    } catch (err) {
        console.log(err);
        res.sendStatus(503);
    }
});
export default router;
