import { createRouter, createWebHashHistory } from "vue-router"
import NoteView from "../views/NoteView.vue"

const routes = [
  {
    path: "/",
    name: "home",
    component: NoteView,
  },
  {
    path: "/note/:id",
    name: "note",
    component: NoteView,
  },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

export default router
