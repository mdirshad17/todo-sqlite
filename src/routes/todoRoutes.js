import express from 'express';
import db from "../db.js"
const router = express.Router();

router.get('/', (req, res) => {
    try {
        const getTodos = db.prepare(`SELECT * FROM todos where user_id = ?`);
        const todos = getTodos.all(req.userId); // Assuming req.user.id contains the authenticated user's ID
        res.status(200).json(todos);
    } catch (err) {
        console.log(err);
        res.sendStatus(503);
    }
});

router.post('/', (req, res) => {
    const { task } = req.body;
    try {
        const insertTodo = db.prepare(`INSERT INTO todos (user_id, task) VALUES (?, ?)`);
        const result = insertTodo.run(req.userId, task); // Assuming req.user.id contains the authenticated user's ID
        res.status(201).json({ id: result.lastInsertRowid, task, completed: 0 });
    } catch (err) {
        console.log(err);
        res.sendStatus(503);
    }
}); 


router.put('/:id', (req, res) => {
    const { id } = req.params;
    const { task, completed } = req.body;
    try {
        const updateTodo = db.prepare(`UPDATE todos SET completed = ? WHERE id = ?`);
        const result = updateTodo.run(completed, id); // Assuming req.user.id contains the authenticated user's ID
        if (result.changes === 0) {
            return res.status(404).send("Todo not found");
        }
        res.status(200).json({message: "Todo updated successfully" });
    } catch (err) {
        console.log(err);
        res.sendStatus(503);
    }
});   


router.delete('/:id', (req, res) => {
    const { id } = req.params;
    const userId = req.userId;
    try {
        const deleteTodo = db.prepare(`DELETE FROM todos WHERE id = ? AND user_id = ?`);
        const result = deleteTodo.run(id,userId); // Assuming req.user.id contains the authenticated user's ID
        if (result.changes === 0) {
            return res.status(404).send("Todo not found or not authorized");
        }
        res.status(200).json({message: "Todo deleted successfully" });
    } catch (err) {
        console.log(err);
        res.sendStatus(503);
    }
});    



export default router;