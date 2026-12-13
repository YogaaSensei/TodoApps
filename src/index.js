import './css/style.css';
import { RENDER_EVENT, initApp, getState, setView, addTodo, addProject, editTodo} from './todo.js';
import { renderApp } from './dom.js';

document.addEventListener('DOMContentLoaded', () => {
    const taskModal = document.getElementById('task-modal');
    const projectModal = document.getElementById('project-modal');
    const taskForm = document.getElementById('task-form');
    const projectForm = document.getElementById('project-form');
    const taskProjectSelect = document.getElementById('task-project');
    const taskModalTitle = document.getElementById('task-modal-title');
    const taskSubmitBtn = document.getElementById('task-submit-btn');
    let editingTodoId = null;

    const openTaskModal = (defaultProjectId = null, todoToEdit = null) => {
        const { projects, selectedProjectId } = getState();
        taskProjectSelect.innerHTML = '';

        projects.forEach((project) => {
            const option = document.createElement('option');
            option.value = project.id;
            option.textContent = project.name;
            taskProjectSelect.appendChild(option);
        });

        taskProjectSelect.value = defaultProjectId || selectedProjectId || projects[0].id;
        document.getElementById('task-date').valueAsDate = new Date();

        if (todoToEdit) {
        editingTodoId = todoToEdit.id;
        taskModalTitle.textContent = 'Edit Task';
        taskSubmitBtn.textContent = 'Save Changes';
        document.getElementById('task-title').value = todoToEdit.title;
        document.getElementById('task-date').value = todoToEdit.dueDate;
        taskProjectSelect.value = todoToEdit.projectId;
    } else {
        editingTodoId = null;
        taskModalTitle.textContent = 'New Task';
        taskSubmitBtn.textContent = 'Create Task';
        document.getElementById('task-title').value = '';
        document.getElementById('task-date').valueAsDate = new Date();
        taskProjectSelect.value = defaultProjectId || selectedProjectId || projects[0].id;
    }
        taskModal.showModal();
    };
    
    const closeTaskModal = () => {
        editingTodoId = null;
        taskForm.reset();
        taskModal.close();
    };
    
    const openProjectModal = () => {
        projectModal.showModal();
    };


    // Navigasi Sidebar
    document.querySelectorAll('.nav-item').forEach((btn) => {
        btn.addEventListener('click', () => setView(btn.dataset.view));
    });

    document.getElementById('open-project-modal').addEventListener('click', openProjectModal);
    document.getElementById('close-task-modal').addEventListener('click', closeTaskModal);
    document.getElementById('cancel-task-modal').addEventListener('click', closeTaskModal);
    document.getElementById('close-project-modal').addEventListener('click', () => projectModal.close());
    document.getElementById('cancel-project-modal').addEventListener('click', () => projectModal.close());

    // Submit Tugas Baru
    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const payload = {
        title: document.getElementById('task-title').value,
        dueDate: document.getElementById('task-date').value,
        projectId: taskProjectSelect.value
    };

    if (editingTodoId) {
        editTodo(editingTodoId, payload); 
        
    } else {
        addTodo(payload);
    }

    closeTaskModal();
        
    });

    // Submit Proyek Baru
    projectForm.addEventListener('submit', (e) => {
        e.preventDefault();
        addProject(document.getElementById('project-name').value);
        projectForm.reset();
        projectModal.close();
    });

    document.addEventListener(RENDER_EVENT, () => {
        renderApp(openTaskModal, openProjectModal);
    });

    initApp();
});