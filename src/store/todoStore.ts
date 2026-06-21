import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { TodoItem, ReminderRule, TodoCategory } from '../types';

interface TodoState {
  todoItems: TodoItem[];
  reminderRules: ReminderRule[];
  addTodo: (todo: Omit<TodoItem, 'id' | 'createdAt'>) => void;
  updateTodo: (id: string, updates: Partial<TodoItem>) => void;
  deleteTodo: (id: string) => void;
  completeTodo: (id: string) => void;
  addReminderRule: (rule: Omit<ReminderRule, 'id'>) => void;
  updateReminderRule: (id: string, updates: Partial<ReminderRule>) => void;
  deleteReminderRule: (id: string) => void;
}

const generateTodoId = () => `todo-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const generateRuleId = () => `rule-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const defaultReminderRules: ReminderRule[] = [
  { id: generateRuleId(), category: 'equipment' as TodoCategory, daysBefore: 30, level: 'info', enabled: true },
  { id: generateRuleId(), category: 'equipment' as TodoCategory, daysBefore: 14, level: 'warning', enabled: true },
  { id: generateRuleId(), category: 'equipment' as TodoCategory, daysBefore: 7, level: 'urgent', enabled: true },
  { id: generateRuleId(), category: 'equipment' as TodoCategory, daysBefore: 1, level: 'urgent', enabled: true },

  { id: generateRuleId(), category: 'inspection' as TodoCategory, daysBefore: 7, level: 'info', enabled: true },
  { id: generateRuleId(), category: 'inspection' as TodoCategory, daysBefore: 3, level: 'warning', enabled: true },
  { id: generateRuleId(), category: 'inspection' as TodoCategory, daysBefore: 1, level: 'urgent', enabled: true },

  { id: generateRuleId(), category: 'gas' as TodoCategory, daysBefore: 7, level: 'info', enabled: true },
  { id: generateRuleId(), category: 'gas' as TodoCategory, daysBefore: 3, level: 'warning', enabled: true },
  { id: generateRuleId(), category: 'gas' as TodoCategory, daysBefore: 1, level: 'urgent', enabled: true },

  { id: generateRuleId(), category: 'drill' as TodoCategory, daysBefore: 30, level: 'info', enabled: true },
  { id: generateRuleId(), category: 'drill' as TodoCategory, daysBefore: 14, level: 'warning', enabled: true },
  { id: generateRuleId(), category: 'drill' as TodoCategory, daysBefore: 7, level: 'urgent', enabled: true },
];

export const useTodoStore = create<TodoState>()(
  persist(
    (set) => ({
      todoItems: [],
      reminderRules: defaultReminderRules,
      addTodo: (todo) =>
        set((state) => ({
          todoItems: [
            ...state.todoItems,
            {
              ...todo,
              id: generateTodoId(),
              createdAt: new Date().toISOString()
            }
          ]
        })),
      updateTodo: (id, updates) =>
        set((state) => ({
          todoItems: state.todoItems.map((item) =>
            item.id === id ? { ...item, ...updates } : item
          )
        })),
      deleteTodo: (id) =>
        set((state) => ({
          todoItems: state.todoItems.filter((item) => item.id !== id)
        })),
      completeTodo: (id) =>
        set((state) => ({
          todoItems: state.todoItems.map((item) =>
            item.id === id
              ? { ...item, completed: true, completedAt: new Date().toISOString() }
              : item
          )
        })),
      addReminderRule: (rule) =>
        set((state) => ({
          reminderRules: [
            ...state.reminderRules,
            {
              ...rule,
              id: generateRuleId()
            }
          ]
        })),
      updateReminderRule: (id, updates) =>
        set((state) => ({
          reminderRules: state.reminderRules.map((rule) =>
            rule.id === id ? { ...rule, ...updates } : rule
          )
        })),
      deleteReminderRule: (id) =>
        set((state) => ({
          reminderRules: state.reminderRules.filter((rule) => rule.id !== id)
        }))
    }),
    {
      name: 'fire-safety-todo'
    }
  )
);
