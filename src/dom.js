import { getState, setView, toggleTodo, deleteTodo, deleteProject } from './todo.js';

function createTaskElement(todo, projects, openTaskModal) {
    const project = projects.find((p) => p.id === todo.projectId);

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const item = document.createElement('div');
    item.className = 'task-item';

    const left = document.createElement('div');
    left.className = 'task-left';

    const checkbox = document.createElement('button');
    checkbox.type = 'button';
    checkbox.className = `task-checkbox ${todo.isCompleted ? 'checked' : ''}`;
    checkbox.innerHTML = todo.isCompleted ? '&#10003;' : '';
    checkbox.addEventListener('click', () => toggleTodo(todo.id));

    const info = document.createElement('div');
    info.className = 'task-info';

    const title = document.createElement('span');
    title.className = `task-title ${todo.isCompleted ? 'completed' : ''}`;
    title.textContent = todo.title;

    const meta = document.createElement('div');
    meta.className = 'task-meta';

    const badge = document.createElement('span');
    badge.className = 'project-badge';
    badge.textContent = project ? project.name : 'General';

    const date = document.createElement('span');
    date.textContent = todo.dueDate;

    meta.append(badge, date);
    info.append(title, meta);
    left.append(checkbox, info);

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn-edit-task';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => openTaskModal(null, todo));

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn-delete-task';
    deleteBtn.title = 'Delete task';
    deleteBtn.innerHTML = '&times;';
    deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

    actions.append(editBtn, deleteBtn);
    item.append(left, actions);
    return item;
}

function createProjectCard(project, todos) {
    const projectTodos = todos.filter((t) => t.projectId === project.id);
    const completedCount = projectTodos.filter((t) => t.isCompleted).length;
    const totalCount = projectTodos.length;
    const percent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

    const card = document.createElement('div');
    card.className = 'project-card';
    card.addEventListener('click', () => setView('project-detail', project.id));

    const title = document.createElement('h3');
    title.className = 'project-card-title';
    title.textContent = project.name;

    const meta = document.createElement('p');
    meta.className = 'project-card-meta';
    meta.textContent = `${totalCount} ${totalCount === 1 ? 'task' : 'tasks'}`;

    const track = document.createElement('div');
    track.className = 'progress-track';

    const fill = document.createElement('div');
    fill.className = 'progress-fill';
    fill.style.width = `${percent}%`;
    track.appendChild(fill);

    const footer = document.createElement('p');
    footer.className = 'project-card-footer';
    footer.textContent = `${completedCount} of ${totalCount} completed`;

    card.append(title, meta, track, footer);
    return card;
}

function renderOverview(container, state, openTaskModal) {
    const totalTasks = state.todos.length;
    const completedTasks = state.todos.filter((t) => t.isCompleted).length;
    const inProgressTasks = totalTasks - completedTasks;

    container.innerHTML = `
        <div class="page-header">
            <div>
                <h2 class="page-title">Overview</h2>
                <p class="page-subtitle">Here's what you have going on.</p>
            </div>
            <button class="btn-primary" id="header-new-task">+ New Task</button>
        </div>

        <div class="stats-grid">
            <div class="stat-card">
                <p class="stat-label">Total Tasks</p>
                <p class="stat-value">${totalTasks}</p>
            </div>
            <div class="stat-card">
                <p class="stat-label">In Progress</p>
                <p class="stat-value">${inProgressTasks}</p>
            </div>
            <div class="stat-card">
                <p class="stat-label">Completed</p>
                <p class="stat-value">${completedTasks}</p>
            </div>
        </div>

        <section class="section-block">
            <h3 class="section-title">Your Projects</h3>
            <div class="projects-grid" id="overview-projects"></div>
        </section>

        <section class="section-block">
            <h3 class="section-title">Upcoming Tasks</h3>
            <div class="task-list" id="overview-upcoming"></div>
        </section>
    `;

    document.getElementById('header-new-task').addEventListener('click', () => openTaskModal());

    const projectsGrid = document.getElementById('overview-projects');
    state.projects.forEach((project) => {
        projectsGrid.appendChild(createProjectCard(project, state.todos));
    });

    const upcomingList = document.getElementById('overview-upcoming');
    const upcomingTodos = state.todos
        .filter((t) => !t.isCompleted)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

    if (upcomingTodos.length === 0) {
        upcomingList.innerHTML = `<div class="empty-state">No upcoming tasks. Enjoy your day!</div>`;
    } else {
        upcomingTodos.forEach((todo) => {
            upcomingList.appendChild(createTaskElement(todo, state.projects, openTaskModal));
        });
    }
}

function renderMyTasks(container, state, openTaskModal) {
    const activeTodos = state.todos.filter((t) => !t.isCompleted);
    const doneTodos = state.todos.filter((t) => t.isCompleted);

    container.innerHTML = `
        <div class="page-header">
            <div>
                <h2 class="page-title">My Tasks</h2>
                <p class="page-subtitle">All tasks across your projects.</p>
            </div>
            <button class="btn-primary" id="header-new-task">+ New Task</button>
        </div>

        <section class="section-block">
            <h3 class="section-title">In Progress (${activeTodos.length})</h3>
            <div class="task-list" id="active-task-list"></div>
        </section>

        <section class="section-block">
            <h3 class="section-title">Completed (${doneTodos.length})</h3>
            <div class="task-list" id="done-task-list"></div>
        </section>
    `;

    document.getElementById('header-new-task').addEventListener('click', () => openTaskModal());

    const activeEl = document.getElementById('active-task-list');
    if (activeTodos.length === 0) {
        activeEl.innerHTML = `<div class="empty-state">No tasks in progress.</div>`;
    } else {
        activeTodos.forEach((todo) => activeEl.appendChild(createTaskElement(todo, state.projects, openTaskModal)));
    }

    const doneEl = document.getElementById('done-task-list');
    if (doneTodos.length === 0) {
        doneEl.innerHTML = `<div class="empty-state">No completed tasks yet.</div>`;
    } else {
        doneTodos.forEach((todo) => doneEl.appendChild(createTaskElement(todo, state.projects, openTaskModal)));
    }
}

function renderAllProjects(container, state, openProjectModal) {
    container.innerHTML = `
        <div class="page-header">
            <div>
                <h2 class="page-title">Projects</h2>
                <p class="page-subtitle">Organize your tasks into focused workspaces.</p>
            </div>
            <button class="btn-primary" id="header-new-project">+ New Project</button>
        </div>
        <div class="projects-grid" id="all-projects-grid"></div>
    `;

    document.getElementById('header-new-project').addEventListener('click', openProjectModal);

    const grid = document.getElementById('all-projects-grid');
    state.projects.forEach((project) => {
        grid.appendChild(createProjectCard(project, state.todos));
    });
}

function renderProjectDetail(container, state, openTaskModal) {
    const project = state.projects.find((p) => p.id === state.selectedProjectId);
    if (!project) {
        setView('overview');
        return;
    }

    const projectTodos = state.todos.filter((t) => t.projectId === project.id);

    container.innerHTML = `
        <div class="page-header">
            <div>
                <h2 class="page-title">${project.name}</h2>
                <p class="page-subtitle">${projectTodos.length} tasks in this project.</p>
            </div>
            <div class="header-actions">
                ${state.projects.length > 1 ? '<button class="btn-danger-outline" id="delete-project-btn">Delete Project</button>' : ''}
                <button class="btn-primary" id="header-new-task">+ Add Task</button>
            </div>
        </div>
        <div class="task-list" id="project-task-list"></div>
    `;

    document.getElementById('header-new-task').addEventListener('click', () => openTaskModal(project.id));

    const deleteBtn = document.getElementById('delete-project-btn');
    if (deleteBtn) {
        deleteBtn.addEventListener('click', () => deleteProject(project.id));
    }

    const listEl = document.getElementById('project-task-list');
    if (projectTodos.length === 0) {
        listEl.innerHTML = `<div class="empty-state">This project has no tasks yet.</div>`;
    } else {
        projectTodos.forEach((todo) => listEl.appendChild(createTaskElement(todo, state.projects, openTaskModal)));
    }
}

export function renderApp(openTaskModal, openProjectModal) {
    const state = getState();

    // Update navigasi aktif di sidebar
    document.querySelectorAll('.nav-item').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.view === state.activeView);
    });

    // Render daftar proyek di sidebar
    const sidebarList = document.getElementById('sidebar-project-list');
    sidebarList.innerHTML = '';
    state.projects.forEach((project) => {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `project-nav-btn ${
            state.activeView === 'project-detail' && state.selectedProjectId === project.id ? 'active' : ''
        }`;

        const dot = document.createElement('span');
        dot.className = 'project-dot';

        const name = document.createElement('span');
        name.textContent = project.name;

        btn.append(dot, name);
        btn.addEventListener('click', () => setView('project-detail', project.id));
        li.appendChild(btn);
        sidebarList.appendChild(li);
    });

    // Render konten utama
    const main = document.getElementById('main-content');
    if (state.activeView === 'overview') {
        renderOverview(main, state, openTaskModal);
    } else if (state.activeView === 'tasks') {
        renderMyTasks(main, state, openTaskModal);
    } else if (state.activeView === 'projects') {
        renderAllProjects(main, state, openProjectModal);
    } else if (state.activeView === 'project-detail') {
        renderProjectDetail(main, state, openTaskModal);
    }
}
