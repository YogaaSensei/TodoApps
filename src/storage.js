const STORAGE_KEY = 'FOCUS_CLEAN_TODO_APPS';

export function saveAppData(data) {
    if (typeof Storage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    }
}

export function loadAppData() {
    if (typeof Storage === 'undefined') {
        return { projects: [{ id: 'default-general', name: 'General' }], todos: [] };
    }

    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
        return {
            projects: [{ id: 'default-general', name: 'General' }],
            todos: []
        };
    }

    const parsed = JSON.parse(raw);
    return {
        projects: parsed.projects?.length ? parsed.projects : [{ id: 'default-general', name: 'General' }],
        todos: parsed.todos || []
    };
}