import { defineStore } from 'pinia'
import { ref } from 'vue'

const STORAGE_KEY = 'markdown-notes'

export const useNotesStore = defineStore('notes', () => {
  const notes = ref([])
  const currentNote = ref(null)
  const saveStatus = ref('saved')

   function loadFromLocal() {
  const data = localStorage.getItem(STORAGE_KEY)
  if (data) {
    try { notes.value = JSON.parse(data) } catch { notes.value = [] }
  }
}

  function writeToLocal() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes.value))
    saveStatus.value = 'saved'
  }

  let _timer = null
  function debouncedWrite() {
    saveStatus.value = 'saving'
    clearTimeout(_timer)
    _timer = setTimeout(writeToLocal, 1500)
  }

  let _idCounter = Date.now()
  function _nextId() {
    return ++_idCounter
  }

  function addNote() {
    const newNote = {
      id: _nextId(),
      title: '未命名笔记',
      content: '# 请输入 Markdown\n\n## 二级标题',
      createTime: new Date().toLocaleString(),
    }
    notes.value.unshift(newNote)
    currentNote.value = newNote
    writeToLocal()
    return newNote
  }

  function selectNote(id) {
    const found = notes.value.find(n => n.id === Number(id))
    currentNote.value = found ?? null
    return currentNote.value
  }

  function saveNote(note) {
    const index = notes.value.findIndex(n => n.id === note.id)
    if (index !== -1) notes.value[index] = note
    debouncedWrite()
  }

  function deleteNote(id) {
    notes.value = notes.value.filter(n => n.id !== id)
    if (currentNote.value?.id === id) {
      currentNote.value = notes.value[0] || null
    }
    writeToLocal()
    return currentNote.value
  }

  function getFirstNote() {
    return notes.value[0] || null
  }

  return {
    notes, currentNote, saveStatus,
    loadFromLocal, addNote, selectNote, saveNote, deleteNote, getFirstNote,
  }
})
