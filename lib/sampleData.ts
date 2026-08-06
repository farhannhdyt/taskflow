import type { Task } from "@/lib/types";
import { uid } from "@/lib/storage";

function daysFromNow(days: number, hour = 18, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function hoursFromNow(hours: number): string {
  const d = new Date();
  d.setHours(d.getHours() + hours, 0, 0, 0);
  return d.toISOString();
}

export function createSampleTasks(): Task[] {
  const now = new Date().toISOString();

  return [
    {
      id: uid(),
      title: "Ship the Q3 product landing page",
      description:
        "Finish the **hero section**, wire up the pricing table and make it *responsive*.\n\n- [x] Hero + headline\n- [ ] Pricing grid\n- [ ] Mobile nav\n\n> Live review with the design team on Friday.",
      dueDate: daysFromNow(2, 16, 30),
      priority: "high",
      category: "Work",
      estimatedMinutes: 180,
      status: "in-progress",
      subtasks: [
        { id: uid(), title: "Hero + headline", done: true },
        { id: uid(), title: "Pricing grid", done: false },
        { id: uid(), title: "Mobile nav", done: false },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uid(),
      title: "Morning run + stretch routine",
      description:
        "30 min run followed by a **10 min** stretching session. Track pace on the watch.",
      dueDate: hoursFromNow(3),
      priority: "medium",
      category: "Fitness",
      estimatedMinutes: 45,
      status: "todo",
      subtasks: [
        { id: uid(), title: "3km run", done: false },
        { id: uid(), title: "Stretch", done: false },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uid(),
      title: "Buy groceries for the week",
      description:
        "Milk, eggs, vegetables, **coffee beans**, pasta and snacks.\n\n1. Produce section\n2. Dairy\n3. Dry goods",
      dueDate: daysFromNow(1, 19, 0),
      priority: "low",
      category: "Personal",
      estimatedMinutes: 60,
      status: "todo",
      subtasks: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uid(),
      title: "Prepare pitch deck for investor meeting",
      description:
        "Compile the **narrative deck** from the latest metrics. Focus on retention numbers.",
      dueDate: daysFromNow(5, 10, 0),
      priority: "high",
      category: "Work",
      estimatedMinutes: 240,
      status: "todo",
      subtasks: [
        { id: uid(), title: "Gather metrics", done: true },
        { id: uid(), title: "Draft narrative", done: false },
        { id: uid(), title: "Review with co-founder", done: false },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uid(),
      title: "Read 30 pages of 'Deep Work'",
      description: "Chapter on *shallow vs deep* work. Take notes in the margin.",
      dueDate: daysFromNow(-1, 21, 0),
      priority: "medium",
      category: "Study",
      estimatedMinutes: 60,
      status: "completed",
      subtasks: [
        { id: uid(), title: "Read chapters 3-4", done: true },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uid(),
      title: "Pay electricity bill",
      description: "Autopay is off this month — pay manually via the portal.",
      dueDate: daysFromNow(3, 12, 0),
      priority: "high",
      category: "Finance",
      estimatedMinutes: 15,
      status: "completed",
      subtasks: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: uid(),
      title: "Deep-clean the kitchen",
      description: "Fridge, countertops, stove and **the forgotten drawer**.",
      dueDate: daysFromNow(4, 11, 0),
      priority: "low",
      category: "Home",
      estimatedMinutes: 90,
      status: "todo",
      subtasks: [],
      createdAt: now,
      updatedAt: now,
    },
  ];
}
