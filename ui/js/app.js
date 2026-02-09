const apiUrl = 'http://localhost:3000';

document.addEventListener('DOMContentLoaded', () => {
  /* =======================
     LOGIN
     ======================= */
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('email').value;
      const password = document.getElementById('password').value;

      try {
        const res = await fetch(`${apiUrl}/users/1`);
        const user = await res.json();

        if (user.email === email && user.password === password) {
          window.location = 'dashboard.html';
        } else {
          document.getElementById('message').innerText = 'Invalid credentials';
        }
      } catch (err) {
        document.getElementById('message').innerText = 'Error connecting API';
      }
    });
  }

  /* =======================
     DASHBOARD
     ======================= */
  const tasksTable = document.getElementById('tasksTable');
  if (tasksTable) {
    fetch(`${apiUrl}/tasks/1`)
      .then((res) => res.json())
      .then((tasks) => {
        const tbody = tasksTable.querySelector('tbody');
        tbody.innerHTML = '';

        tasks.forEach((t) => {
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td>${t.title}</td>
            <td>${t.description}</td>
            <td>${t.status}</td>
            <td>
              <button onclick="editTask(${t.id})">Edit</button>
              <button onclick="deleteTask(${t.id})">Delete</button>
            </td>
          `;
          tbody.appendChild(tr);
        });
      });
  }

  /* =======================
     TASK FORM (CREATE / EDIT)
     ======================= */
  const taskForm = document.getElementById('taskForm');
  if (taskForm) {
    taskForm.addEventListener('submit', handleTaskSubmit);

    // If editing, preload task data
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    if (id) {
      fetch(`${apiUrl}/tasks/1`)
        .then((res) => res.json())
        .then((tasks) => {
          const task = tasks.find((t) => t.id == id);
          if (task) {
            document.getElementById('title').value = task.title;
            document.getElementById('description').value = task.description;
            document.getElementById('status').value = task.status;
          }
        });
    }
  }
});

/* =======================
   GLOBAL FUNCTIONS
   ======================= */

function editTask(id) {
  window.location = `task_form.html?id=${id}`;
}

function deleteTask(id) {
  fetch(`${apiUrl}/tasks/${id}`, { method: 'DELETE' })
    .then(() => window.location.reload());
}

async function handleTaskSubmit(e) {
  e.preventDefault();

  const title = document.getElementById('title').value;
  const description = document.getElementById('description').value;
  const status = document.getElementById('status').value;

  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  try {
    if (id) {
      // EDIT
      await fetch(`${apiUrl}/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, status }),
      });
      document.getElementById('message').innerText = 'Task updated';
    } else {
      // CREATE
      await fetch(`${apiUrl}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: 1,
          title,
          description,
          status,
        }),
      });
      document.getElementById('message').innerText = 'Task created';
    }
  } catch (err) {
    document.getElementById('message').innerText = 'Error saving task';
  }
}
