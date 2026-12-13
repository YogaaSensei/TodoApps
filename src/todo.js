import { saveAppData, loadAppData } from './storage.js';

export const RENDER_EVENT = 'render-focus-app';

const state = {
    projects: [],
    todos: [],
    activeView: 'overview', 
    selectedProjectId: null
};

function syncAndRender() {
    saveAppData({ projects: state.projects, todos: state.todos });
    document.dispatchEvent(new Event(RENDER_EVENT));
}

export function initApp() {
    const data = loadAppData();
    state.projects = data.projects;
    state.todos = data.todos;
    document.dispatchEvent(new Event(RENDER_EVENT));
}

export function getState() {
    return state;
}

export function setView(view, projectId = null) {
    state.activeView = view;
    state.selectedProjectId = projectId;
    document.dispatchEvent(new Event(RENDER_EVENT));
}

export function addProject(name) {
    const newProject = {
        id: crypto.randomUUID(),
        name: name.trim()
    };
    state.projects.push(newProject);
    state.activeView = 'project-detail';
    state.selectedProjectId = newProject.id;
    syncAndRender();
}

export function deleteProject(projectId) {
    if (state.projects.length <= 1) return;
    state.projects = state.projects.filter((p) => p.id !== projectId);
    state.todos = state.todos.filter((t) => t.projectId !== projectId);
    state.activeView = 'overview';
    state.selectedProjectId = null;
    syncAndRender();
}

export function addTodo({ title, dueDate, projectId }) {
    const newTodo = {
        id: crypto.randomUUID(),
        title: title.trim(),
        dueDate,
        projectId: projectId || state.projects[0].id,
        isCompleted: false
    };
    state.todos.push(newTodo);
    syncAndRender();
}

export function toggleTodo(todoId) {
    const target = state.todos.find((t) => t.id === todoId);
    if (!target) return;
    target.isCompleted = !target.isCompleted;
    syncAndRender();
}

export function deleteTodo(todoId) {
    state.todos = state.todos.filter((t) => t.id !== todoId);
    syncAndRender();
}

export function editTodo(todoId, { title, dueDate, projectId }) {
    const target = state.todos.find((t) => t.id === todoId);
    if (!target) return;
    
    target.title = title.trim();
    target.dueDate = dueDate;
    target.projectId = projectId;
    syncAndRender();
}