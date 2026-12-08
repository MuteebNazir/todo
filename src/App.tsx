import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getTodos, addTodo, toggleTodo, deleteTodo } from "./services/api";

export default function App() {
  const [text, setText] = useState("");
  const queryClient = useQueryClient();

  const {
    data: todos,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["todos"],
    queryFn: getTodos,
  });

  // The server saves data, so after every change we refetch the list
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["todos"] });

  const add = useMutation({
    mutationFn: addTodo,
    onSuccess: () => {
      refresh();
      setText("");
    },
  });

  const toggle = useMutation({ mutationFn: toggleTodo, onSuccess: refresh });

  const remove = useMutation({ mutationFn: deleteTodo, onSuccess: refresh });

  if (isPending) return <p>Loading todos...</p>;
  if (isError) return <p>Error: {error.message}</p>;

  return (
    <div
      style={{ maxWidth: 500, margin: "40px auto", fontFamily: "sans-serif" }}
    >
      <h1>Todo Manager</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) add.mutate(text.trim());
        }}
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a new todo"
          style={{ padding: 8, width: "70%" }}
        />
        <button type="submit" disabled={add.isPending} style={{ padding: 8 }}>
          {add.isPending ? "Adding..." : "Add"}
        </button>
      </form>

      <ul style={{ listStyle: "none", padding: 0 }}>
        {todos.map((t) => (
          <li key={t.id} style={{ display: "flex", gap: 8, padding: "8px 0" }}>
            <input
              type="checkbox"
              checked={t.completed}
              onChange={() =>
                toggle.mutate({ id: t.id, completed: !t.completed })
              }
            />
            <span
              style={{
                flex: 1,
                textDecoration: t.completed ? "line-through" : "none",
              }}
            >
              {t.todo}
            </span>
            <button onClick={() => remove.mutate(t.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
