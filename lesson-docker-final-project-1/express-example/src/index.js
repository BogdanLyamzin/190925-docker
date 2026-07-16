import express from "express";
import {readFile, writeFile} from "node:fs/promises";
import {resolve} from "node:path";
import Joi from "joi";

import { HttpError } from "./errors.js";

const notesPath = resolve("src", "notes.json");

const app = express();

app.use(express.json());

const addNoteSchema = Joi.object({
    title: Joi.string().required(),
    content: Joi.string().required(),
})

const getNotes = async()=> {
    const data = await readFile(notesPath);
    const notes = JSON.parse(data);
    return notes;
}

app.get("/api/notes", async(req, res)=> {
    const notes = await getNotes();
    res.json(notes);
})

app.post("/api/notes", async(req, res)=> {
    await addNoteSchema.validateAsync(req.body, {abortEarly: false});
    const notes = await getNotes();
    const newNote = {
        id: notes[notes.length - 1].id + 1,
        ...req.body,
    };
    notes.push(newNote);
    await writeFile(notesPath, JSON.stringify(notes, null, 2));
    res.status(201).json(newNote);
})


// const getNotes = async(req, res)=> {
//     const data = await readFile(notesPath);
//     const notes = JSON.parse(data);
//     res.json(notes);
// };

// app.get("/api/notes", (req, res, next)=> {
//     try {
//         getNotes(req, res, next); 
//     }
//     catch(error) {
//         next(error);
//     }
// })

app.use((error, req, res, next)=> {
    if(error instanceof Joi.ValidationError) {
        error.status = 400;
    }
    const {status = 500, message = "Server error"} = error;
    res.status(status).json({
        message,
    })
})

app.listen(3000, ()=> {
    console.log("Server running on 3000 port")
})