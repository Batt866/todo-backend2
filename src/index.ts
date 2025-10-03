import cors from "cors";
import express, { Application, Request, Response } from "express";
import { nanoid } from "nanoid";
import fs, { stat } from "node:fs";

const app: Application = express();
const port = 3000;
function getTasks() {
  const data = fs.readFileSync("data.txt", "utf8");
  const tasks = JSON.parse(data);
  return tasks;
}
app.use(cors());
app.use(express.json());

app.get("/", (req: Request, res: Response) => {
  res.send("Hello World2!");
});

function writeTasks(tasks: { id: string; name: string; check: boolean }[]) {
  fs.writeFile("data.txt", JSON.stringify(tasks), (err) => {});
}

app.get("/tasks", (req: Request, res: Response) => {
  const { status } = req.query;
  const tasks = getTasks();

  const filteredTasks = tasks.filter((task: { check: boolean }) => {
    if (status === "All") {
      return true;
    } else if (status === "Active") {
      return !task.check;
    } else {
      return task.check;
    }
  });

  res.send(filteredTasks);
});

app.post("/tasks", (req: Request, res: Response) => {
  const id = nanoid();
  const { name } = req.body;
  const { check } = req.body;

  if (!name) {
    res.status(400).send({ message: "name is required" });
    return;
  }

  const tasks = getTasks();

  tasks.unshift({ id, name, check });

  writeTasks(tasks);

  res.status(201).send({ id });
});

app.delete("/tasks/:id", (req: Request, res: Response) => {
  const id = req.params.id;
  const tasks = getTasks();
  const newTasks = tasks.filter(
    (task: { id: string; name: string; check: boolean }) => task.id !== id
  );
  writeTasks(newTasks);

  res.sendStatus(204);
});
app.delete("/tasks", (req: Request, res: Response) => {
  const newTasks: [] = [];

  writeTasks(newTasks);

  res.sendStatus(204);
});

app.put("/tasks/:id", (req: Request, res: Response) => {
  const id = req.params.id;
  const tasks = getTasks();
  const { name } = req.body;
  const index = tasks.findIndex(
    (task: { id: string; name: string; check: boolean }) => task.id === id
  );
  tasks[index].name = name;
  writeTasks(tasks);
  res.sendStatus(204);
});
app.put("/toggle/tasks/:id", (req: Request, res: Response) => {
  const id = req.params.id;
  const tasks = getTasks();
  const { name } = req.body;
  const { check } = req.body;
  const index = tasks.findIndex(
    (task: { id: string; name: string; check: boolean }) => task.id === id
  );
  tasks[index].check = check;
  writeTasks(tasks);
  res.sendStatus(204);
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
