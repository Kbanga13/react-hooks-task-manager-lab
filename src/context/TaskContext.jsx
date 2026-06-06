import React, { createContext, useState, useEffect } from "react";

export const TaskContext = createContext();

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    fetch("http://localhost:6001/tasks")
      .then((response) => response.json())
      .then((data) => setTasks(data))
      .catch((error) => console.error("Failed to load tasks", error));
  }, []);

  function toggleComplete(id) {
    setTasks((currentTasks) => {
      const task = currentTasks.find((taskItem) => taskItem.id === id);
      if (!task) return currentTasks;
      const updatedTask = { ...task, completed: !task.completed };

      fetch(`http://localhost:6001/tasks/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ completed: updatedTask.completed }),
      })
        .then((response) => response.json())
        .then((savedTask) => {
          setTasks((latestTasks) =>
            latestTasks.map((taskItem) =>
              taskItem.id === savedTask.id ? savedTask : taskItem
            )
          );
        })
        .catch((error) => console.error("Failed to update task", error));

      return currentTasks.map((taskItem) =>
        taskItem.id === id ? updatedTask : taskItem
      );
    });
  }

  function addTask(title) {
    const newTask = { title, completed: false };

    fetch("http://localhost:6001/tasks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newTask),
    })
      .then((response) => response.json())
      .then((savedTask) => {
        setTasks((currentTasks) => [...currentTasks, savedTask]);
      })
      .catch((error) => console.error("Failed to add task", error));
  }

  return (
    <TaskContext.Provider value={{ tasks, toggleComplete, addTask }}>
      {children}
    </TaskContext.Provider>
  );
}
