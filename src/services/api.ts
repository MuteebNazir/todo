export interface Todo {
  id: string;
  todo: string;
  completed: boolean;
}

const BASE = "http://localhost:5000/api/todos";
const headers = { "Content-Type": "application/json" };

export async function getTodos(): Promise<Todo[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Failed to fetch todos");
  return res.json();
}

export async function addTodo(todo: string): Promise<Todo> {
  const res = await fetch(BASE, {
    method: "POST",
    headers,
    body: JSON.stringify({ todo }),
  });
  if (!res.ok) throw new Error("Failed to add todo");
  return res.json();
}

export async function toggleTodo(args: {
  id: string;
  completed: boolean;
}): Promise<Todo> {
  const res = await fetch(`${BASE}/${args.id}`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ completed: args.completed }),
  });
  if (!res.ok) throw new Error("Failed to update todo");
  return res.json();
}

export async function deleteTodo(id: string): Promise<string> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Failed to delete todo");
  return id;
}
