import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Item,
  Category,
  Supplier,
  Transaction,
  User,
  AppNotification,
  CompanySettings,
  TransactionType,
  Activity,
} from "@/types";
import {
  seedItems,
  seedCategories,
  seedSuppliers,
  seedTransactions,
  seedUsers,
  seedNotifications,
  defaultCompanySettings,
} from "@/data/mockData";
import { generateId } from "@/lib/utils";

interface DataState {
  items: Item[];
  categories: Category[];
  suppliers: Supplier[];
  transactions: Transaction[];
  users: User[];
  notifications: AppNotification[];
  activities: Activity[];
  settings: CompanySettings;

  // Items
  addItem: (item: Omit<Item, "id" | "createdAt" | "updatedAt">) => void;
  updateItem: (id: string, updates: Partial<Item>) => void;
  deleteItem: (id: string) => void;
  deleteItems: (ids: string[]) => void;

  // Categories
  addCategory: (cat: Omit<Category, "id" | "createdAt">) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;

  // Suppliers
  addSupplier: (sup: Omit<Supplier, "id" | "createdAt">) => void;
  updateSupplier: (id: string, updates: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => void;

  // Inventory operations
  stockOperation: (
    itemId: string,
    type: TransactionType,
    quantity: number,
    note: string,
    user: User
  ) => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;

  // Settings
  updateSettings: (updates: Partial<CompanySettings>) => void;

  // Activities
  addActivity: (description: string, user: User) => void;
}

export const useDataStore = create<DataState>()(
  persist(
    (set, get) => ({
      items: seedItems,
      categories: seedCategories,
      suppliers: seedSuppliers,
      transactions: seedTransactions,
      users: seedUsers,
      notifications: seedNotifications,
      activities: [],
      settings: defaultCompanySettings,

      addItem: (item) =>
        set((state) => {
          const now = new Date().toISOString();
          const newItem: Item = {
            ...item,
            id: generateId("itm"),
            createdAt: now,
            updatedAt: now,
          };
          return { items: [newItem, ...state.items] };
        }),

      updateItem: (id, updates) =>
        set((state) => ({
          items: state.items.map((it) =>
            it.id === id ? { ...it, ...updates, updatedAt: new Date().toISOString() } : it
          ),
        })),

      deleteItem: (id) =>
        set((state) => ({
          items: state.items.filter((it) => it.id !== id),
        })),

      deleteItems: (ids) =>
        set((state) => ({
          items: state.items.filter((it) => !ids.includes(it.id)),
        })),

      addCategory: (cat) =>
        set((state) => ({
          categories: [
            ...state.categories,
            { ...cat, id: generateId("cat"), createdAt: new Date().toISOString() },
          ],
        })),

      updateCategory: (id, updates) =>
        set((state) => ({
          categories: state.categories.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        })),

      deleteCategory: (id) =>
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== id),
        })),

      addSupplier: (sup) =>
        set((state) => ({
          suppliers: [
            ...state.suppliers,
            { ...sup, id: generateId("sup"), createdAt: new Date().toISOString() },
          ],
        })),

      updateSupplier: (id, updates) =>
        set((state) => ({
          suppliers: state.suppliers.map((s) =>
            s.id === id ? { ...s, ...updates } : s
          ),
        })),

      deleteSupplier: (id) =>
        set((state) => ({
          suppliers: state.suppliers.filter((s) => s.id !== id),
        })),

      stockOperation: (itemId, type, quantity, note, user) =>
        set((state) => {
          const item = state.items.find((it) => it.id === itemId);
          if (!item) return state;

          let newQty = item.quantity;
          if (type === "stock_in") newQty += quantity;
          else if (type === "stock_out") newQty = Math.max(0, newQty - quantity);
          else newQty = Math.max(0, newQty + quantity);

          const txn: Transaction = {
            id: generateId("txn"),
            itemId,
            itemName: item.name,
            type,
            quantity,
            balanceAfter: newQty,
            note,
            userId: user.id,
            userName: user.name,
            createdAt: new Date().toISOString(),
          };

          const updatedItems = state.items.map((it) =>
            it.id === itemId
              ? { ...it, quantity: newQty, updatedAt: new Date().toISOString() }
              : it
          );

          // Auto-generate notification if low/out of stock
          let newNotifications = state.notifications;
          if (newQty === 0) {
            newNotifications = [
              {
                id: generateId("ntf"),
                type: "out_of_stock" as const,
                title: "Out of Stock",
                message: `${item.name} is now out of stock`,
                read: false,
                createdAt: new Date().toISOString(),
              },
              ...newNotifications,
            ];
          } else if (newQty <= item.reorderLevel) {
            newNotifications = [
              {
                id: generateId("ntf"),
                type: "low_stock" as const,
                title: "Low Stock Alert",
                message: `${item.name} is below reorder level (${newQty} units)`,
                read: false,
                createdAt: new Date().toISOString(),
              },
              ...newNotifications,
            ];
          }

          return {
            items: updatedItems,
            transactions: [txn, ...state.transactions],
            notifications: newNotifications,
          };
        }),

      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),

      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        })),

      deleteNotification: (id) =>
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        })),

      updateSettings: (updates) =>
        set((state) => ({
          settings: { ...state.settings, ...updates },
        })),

      addActivity: (description, user) =>
        set((state) => ({
          activities: [
            {
              id: generateId("act"),
              type: "user_action",
              description,
              userId: user.id,
              userName: user.name,
              createdAt: new Date().toISOString(),
            },
            ...state.activities,
          ].slice(0, 100),
        })),
    }),
    {
      name: "stockflow-data",
      version: 1,
    }
  )
);
