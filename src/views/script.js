let token = null;

const $ = id => document.getElementById(id);

// Mostrar mensajes al usuario
function notify(message) {
    $('message').textContent = message;
}

// Interpretar los caracteres escapados como texto
function decodeText(value) {
    const entities = {
        '&amp;': '&',
        '&lt;': '<',
        '&gt;': '>',
        '&quot;': '"',
        '&#x27;': "'",
        '&#x2F;': '/',
        '&#x5C;': '\\',
        '&#96;': '`'
    };

    return String(value ?? '').replace(
        /&amp;|&lt;|&gt;|&quot;|&#x27;|&#x2F;|&#x5C;|&#96;/g,
        match => entities[match]
    );
}

// Realizar solicitudes a la API
async function request(url, method = 'GET', data) {
    const headers = {
        'Content-Type': 'application/json'
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(url, {
        method,
        headers,
        body: data === undefined
            ? undefined
            : JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
        if (token && response.status === 401) {
            clearSession();
        }

        throw new Error(result.mensaje || 'Error de solicitud');
    }

    return result;
}

function clearSession() {
    token = null;
    $('dashboard').hidden = true;
    $('authPanel').hidden = false;
    $('taskList').textContent = '';
    $('aiResult').textContent = '';
    clearForm();
}

// Registrar usuario
$('registerForm').addEventListener('submit', async event => {
    event.preventDefault();

    try {
        const result = await request('/api/auth/register', 'POST', {
            name: $('registerName').value,
            email: $('registerEmail').value,
            password: $('registerPassword').value
        });

        notify(result.mensaje);
        event.target.reset();

    } catch (error) {
        notify(error.message);
    }
});

// Iniciar sesion
$('loginForm').addEventListener('submit', async event => {
    event.preventDefault();

    try {
        const result = await request('/api/auth/login', 'POST', {
            email: $('email').value,
            password: $('password').value
        });

        token = result.token;

        $('authPanel').hidden = true;
        $('dashboard').hidden = false;

        $('welcomeMessage').textContent =
            `Bienvenido, ${decodeText(result.usuario.name)}`;

        event.target.reset();

        await loadTasks();

        notify('Sesion iniciada correctamente');

    } catch (error) {
        notify(error.message);
    }
});

// Consultar tareas
async function loadTasks() {
    const result = await request('/api/tasks');
    const container = $('taskList');

    container.textContent = '';

    if (result.tareas.length === 0) {
        container.textContent = 'No tienes tareas registradas.';
    }

    for (const task of result.tareas) {

        const card = document.createElement('article');
        card.className = 'task';

        const title = document.createElement('h3');
        title.textContent = decodeText(task.title);

        const description = document.createElement('p');
        description.textContent = decodeText(task.description);

        const status = document.createElement('p');
        status.textContent = `Estado: ${task.status}`;

        const edit = document.createElement('button');
        edit.textContent = 'Editar';
        edit.addEventListener('click', () => {
            $('taskId').value = task.id;
            $('title').value = decodeText(task.title);
            $('description').value = decodeText(task.description);
            $('status').value = task.status;
            $('title').focus();
        });

        const remove = document.createElement('button');
        remove.textContent = 'Eliminar';
        remove.className = 'delete';

        remove.addEventListener('click', async () => {
            if (!confirm('¿Deseas eliminar esta tarea?')) {
                return;
            }

            try {
                await request(`/api/tasks/${task.id}`, 'DELETE');
                await loadTasks();
                notify('Tarea eliminada correctamente');

            } catch (error) {
                notify(error.message);
            }
        });

        card.append(title, description, status, edit, remove);
        container.appendChild(card);
    }
}

// Crear o modificar tareas
$('taskForm').addEventListener('submit', async event => {
    event.preventDefault();

    const id = $('taskId').value;

    const data = {
        title: $('title').value,
        description: $('description').value,
        status: $('status').value
    };

    try {
        const result = await request(
            id ? `/api/tasks/${id}` : '/api/tasks',
            id ? 'PUT' : 'POST',
            data
        );

        clearForm();
        await loadTasks();
        notify(result.mensaje);

    } catch (error) {
        notify(error.message);
    }
});

function clearForm() {
    $('taskForm').reset();
    $('taskId').value = '';
}

$('cancelEdit').addEventListener('click', clearForm);

// Consultar inteligencia artificial
$('aiForm').addEventListener('submit', async event => {
    event.preventDefault();

    try {
        const result = await request('/api/ai/priority', 'POST', {
            days: Number($('days').value),
            impact: Number($('impact').value)
        });

        $('aiResult').textContent =
            `Prioridad recomendada: ${result.prioridad.toUpperCase()}`;

    } catch (error) {
        $('aiResult').textContent = error.message;
    }
});

// Cerrar sesion
$('logoutButton').addEventListener('click', async () => {
    try {
        const result = await request('/api/auth/logout', 'POST');

        clearSession();
        notify(result.mensaje);

    } catch (error) {
        notify(error.message);
    }
});