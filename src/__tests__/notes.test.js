import { describe, it, expect, beforeEach } from "vitest"
import { createPinia, setActivePinia } from "pinia"
import { useNotesStore } from "../stores/notes.js"

// Mock localStorage
const storage = new Map()
Object.defineProperty(globalThis, "localStorage", {
  value: {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, val) => storage.set(key, val),
    removeItem: (key) => storage.delete(key),
    clear: () => storage.clear(),
  },
  writable: true,
})

beforeEach(() => {
  storage.clear()
  setActivePinia(createPinia())
})

let noteIdCounter = 1000
function makeNote(overrides = {}) {
  return {
    id: noteIdCounter++,
    title: "测试笔记",
    content: "测试内容",
    createTime: new Date().toLocaleString(),
    ...overrides,
  }
}

describe("useNotesStore", () => {
  it("addNote creates a note with correct structure", () => {
    const store = useNotesStore()
    const note = store.addNote()

    expect(note).toHaveProperty("id")
    expect(note).toHaveProperty("title", "未命名笔记")
    expect(note).toHaveProperty("content")
    expect(note).toHaveProperty("createTime")
    expect(typeof note.id).toBe("number")
    expect(store.notes).toHaveLength(1)
    expect(store.currentNote?.id).toBe(note.id)
  })

  it("selectNote finds a note by id", () => {
    const store = useNotesStore()
    const n1 = store.addNote()
    store.addNote()

    const found = store.selectNote(n1.id)
    expect(found?.id).toBe(n1.id)
    expect(store.currentNote?.id).toBe(n1.id)
  })

  it("selectNote returns null for non-existent id", () => {
    const store = useNotesStore()
    store.addNote()

    const found = store.selectNote(999999)
    expect(found).toBeNull()
    expect(store.currentNote).toBeNull()
  })

  it("deleteNote removes a note and sets next current", () => {
    const store = useNotesStore()
    store.notes.push(makeNote({ id: 1 }), makeNote({ id: 2 }), makeNote({ id: 3 }))
    store.currentNote = store.notes[0]

    const next = store.deleteNote(2)
    expect(store.notes).toHaveLength(2)
    expect(store.notes.find((n) => n.id === 2)).toBeUndefined()
    expect(store.currentNote?.id).toBe(1)
    expect(next?.id).toBe(1)
  })

  it("deleteNote removes last note and sets current to null", () => {
    const store = useNotesStore()
    store.notes.push(makeNote({ id: 1 }))
    store.currentNote = store.notes[0]

    const next = store.deleteNote(1)
    expect(store.notes).toHaveLength(0)
    expect(store.currentNote).toBeNull()
    expect(next).toBeNull()
  })

  it("loadFromLocal restores persisted notes", () => {
    const data = [makeNote({ id: 1, title: "已存笔记" })]
    storage.set("markdown-notes", JSON.stringify(data))

    const store = useNotesStore()
    store.loadFromLocal()
    expect(store.notes).toHaveLength(1)
    expect(store.notes[0].id).toBe(1)
    expect(store.notes[0].title).toBe("已存笔记")
  })

  it("addNote automatically persists to localStorage", () => {
    const store = useNotesStore()
    store.addNote()

    const raw = localStorage.getItem("markdown-notes")
    const parsed = JSON.parse(raw)
    expect(parsed).toHaveLength(1)
    expect(parsed[0].title).toBe("未命名笔记")
  })

  it("deleteNote also persists to localStorage", () => {
    const store = useNotesStore()
    store.notes.push(makeNote({ id: 1 }), makeNote({ id: 2 }))
    store.currentNote = store.notes[0]
    store.deleteNote(1)

    const raw = localStorage.getItem("markdown-notes")
    const parsed = JSON.parse(raw)
    expect(parsed).toHaveLength(1)
    expect(parsed[0].id).toBe(2)
  })
})
