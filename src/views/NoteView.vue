<template>
  <div class="app-wrap">
    <header class="app-header">
      <span class="app-logo">Markdown Note</span>
      <ThemeToggle />
    </header>
    <div class="app-container">
      <template v-if="!store.notes.length &&!loading">
        <div class="empty-state">
          <p>暂无笔记</p>
          <button class="add-btn" @click="addAndNavigate">创建第一篇笔记</button>
        </div>
      </template>

      <template v-else>
        <NoteList
          :notes="store.notes"
          :activeId="store.currentNote?.id"
          @add="addAndNavigate"
        />

        <NoteEditor
          v-if="store.currentNote"
          v-model="store.currentNote"
          :saveStatus="store.saveStatus"
          @save="store.saveNote"
          @delete="handleDelete"
          @export-html="exportHtml"
        />

        <NotePreview :content="store.currentNote?.content || ''" />
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from "vue"
import { useRoute, useRouter } from "vue-router"
import { useNotesStore } from "../stores/notes.js"
import NoteList from "../components/NoteList.vue"
import NoteEditor from "../components/NoteEditor.vue"
import NotePreview from "../components/NotePreview.vue"
import ThemeToggle from "../components/ThemeToggle.vue"

const route = useRoute()
const router = useRouter()
const store = useNotesStore()
const loading = ref(true)
//页面启动时重新加载所有笔记
onMounted(() => {
   store.loadFromLocal()
  syncFromRoute(route.params.id)
  loading.value = false
})

watch(() => route.params.id, (id) => {
  if (!loading.value) syncFromRoute(id)
})

function syncFromRoute(id) {
  if (id) {
    const found = store.selectNote(id)
    if (!found && store.notes.length > 0) {
      router.replace({ name: "note", params: { id: store.notes[0].id } })
    }
  } else if (store.notes.length > 0) {
    router.replace({ name: "note", params: { id: store.notes[0].id } })
  }
}

function addAndNavigate() {
  const note = store.addNote()
  router.push({ name: "note", params: { id: note.id } })
}

function handleDelete(id) {
  const next = store.deleteNote(id)
  if (next) {
    router.replace({ name: "note", params: { id: next.id } })
  } else {
    router.replace({ name: "home" })
  }
}

function exportHtml(html) {
  const blob = new Blob([html], { type: "text/html" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `笔记_${new Date().getTime()}.html`
  a.click()
}

function handleKeydown(e) {
  const mod = e.ctrlKey || e.metaKey
  if (!mod) return
  if (e.key === "n" || e.key === "N") {
    e.preventDefault()
    addAndNavigate()
  } else if (e.key === "s" || e.key === "S") {
    e.preventDefault()
    if (store.currentNote) store.saveNote(store.currentNote)
  }
}
onMounted(() => document.addEventListener("keydown", handleKeydown))
onUnmounted(() => document.removeEventListener("keydown", handleKeydown))
</script>

<style scoped>
.app-wrap {
  width: 100vw;
  height: 100vh;
  background: var(--color-bg);
  display: flex;
  flex-direction: column;
  transition: var(--transition-smooth);
}

.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-surface);
  transition: var(--transition-smooth);
  flex-shrink: 0;
}

.app-logo {
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text);
  letter-spacing: -0.3px;
}

.app-container {
  display: flex;
  flex: 1;
  gap: 12px;
  padding: 12px;
  min-height: 0;
  transition: var(--transition-smooth);
}

.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  color: var(--color-text-secondary);
  font-size: 15px;
}

.add-btn {
  padding: 10px 20px;
  background: var(--color-accent);
  color: #fff;
  border: none;
  border-radius: var(--radius-md);
  font-size: 14px;
  font-weight: 500;
  font-family: var(--font-sans);
  cursor: pointer;
  transition: background var(--transition-fast);
}
.add-btn:hover {
  background: var(--color-accent-hover);
}

@media (max-width: 900px) {
  .app-container {
    flex-direction: column;
  }
}
</style>
