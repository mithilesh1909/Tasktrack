const apiBase = '/api';
const app = document.getElementById('app');
const nav = document.getElementById('nav');

const state = {
  token: localStorage.getItem('tasktrackToken') || null,
  user: null,
  projects: [],
  currentProject: null,
  users: []
};

const apiFetch = async (path, options = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }

  const response = await fetch(`${apiBase}${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });

  const data = await response.json();
  if (!response.ok) {
    throw data;
  }

  return data;
};

const setToken = (token) => {
  state.token = token;
  if (token) {
    localStorage.setItem('tasktrackToken', token);
  } else {
    localStorage.removeItem('tasktrackToken');
  }
};

const setUser = (user) => {
  state.user = user;
  renderNav();
};

const renderNav = () => {
  if (!state.user) {
    nav.innerHTML = `
      <button onclick="navigate('login')">Login</button>
      <button onclick="navigate('register')" class="secondary nav-button">Register</button>
    `;
    return;
  }

  nav.innerHTML = `
    <span>Welcome, ${state.user.name}</span>
    <button onclick="navigate('dashboard')">Dashboard</button>
    <button onclick="navigate('projects')" class="secondary nav-button">Projects</button>
    <button onclick="logout()" class="secondary nav-button">Logout</button>
  `;
};

window.navigate = async (view, payload = {}) => {
  if (view !== 'login' && view !== 'register' && !state.token) {
    navigate('login');
    return;
  }

  switch (view) {
    case 'register':
      renderRegister();
      break;
    case 'dashboard':
      await renderDashboard();
      break;
    case 'projects':
      await renderProjects();
      break;
    case 'project':
      await renderProject(payload.projectId);
      break;
    default:
      if (!state.token) {
        renderLogin();
      } else {
        navigate('dashboard');
      }
      break;
  }
};

const showMessage = (container, message, type = 'error') => {
  const existing = container.querySelector('.message');
  if (existing) existing.remove();
  const p = document.createElement('p');
  p.className = 'message';
  p.textContent = message;
  if (type === 'success') p.style.color = 'var(--success)';
  container.appendChild(p);
};

const logout = () => {
  setToken(null);
  setUser(null);
  state.projects = [];
  state.currentProject = null;
  navigate('login');
};

const renderLogin = () => {
  document.title = 'TaskTrack | Login';
  app.innerHTML = `
    <div class="container">
      <div class="card">
        <h2>Login</h2>
        <div class="form-grid">
          <input id="email" placeholder="Email" />
          <input id="password" type="password" placeholder="Password" />
          <button id="loginBtn">Sign in</button>
          <button id="gotoRegister" class="secondary">Create account</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('loginBtn').onclick = async () => {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    const container = app.querySelector('.card');

    try {
      const data = await apiFetch('/auth/login', { method: 'POST', body: { email, password } });
      setToken(data.token);
      setUser(data.user);
      await reloadUsers();
      navigate('dashboard');
    } catch (error) {
      showMessage(container, error.error || error.message || 'Login failed');
    }
  };

  document.getElementById('gotoRegister').onclick = () => navigate('register');
};

const renderRegister = () => {
  document.title = 'TaskTrack | Register';
  app.innerHTML = `
    <div class="container">
      <div class="card">
        <h2>Create account</h2>
        <div class="form-grid">
          <input id="name" placeholder="Full name" />
          <input id="email" placeholder="Email" />
          <input id="password" type="password" placeholder="Password" />
          <button id="registerBtn">Register</button>
          <button id="gotoLogin" class="secondary">Already have account</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('registerBtn').onclick = async () => {
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    const container = app.querySelector('.card');

    try {
      const data = await apiFetch('/auth/register', { method: 'POST', body: { name, email, password } });
      setToken(data.token);
      setUser(data.user);
      await reloadUsers();
      navigate('dashboard');
    } catch (error) {
      showMessage(container, error.error || error.message || 'Registration failed');
    }
  };

  document.getElementById('gotoLogin').onclick = () => navigate('login');
};

const renderDashboard = async () => {
  document.title = 'TaskTrack | Dashboard';
  app.innerHTML = `
    <div class="container">
      <div class="card">
        <h2>Dashboard</h2>
        <div id="dashboardStats" class="grid grid-3"></div>
      </div>
      <div id="dashboardTasks"></div>
    </div>
  `;

  try {
    const data = await apiFetch('/dashboard', { method: 'GET' });
    const stats = data.stats;
    const statsContainer = document.getElementById('dashboardStats');
    statsContainer.innerHTML = `
      <div class="card"><h3>Total tasks</h3><p>${stats.total}</p></div>
      <div class="card"><h3>In progress</h3><p>${stats.inProgress}</p></div>
      <div class="card"><h3>Completed</h3><p>${stats.completed}</p></div>
      <div class="card"><h3>Pending</h3><p>${stats.pending}</p></div>
      <div class="card"><h3>Overdue</h3><p>${stats.overdue}</p></div>
    `;

    const tasksSection = document.getElementById('dashboardTasks');
    tasksSection.innerHTML = `
      <div class="card">
        <h3>My tasks</h3>
        ${data.myTasks.length === 0 ? '<p>No tasks assigned.</p>' : ''}
        <div>${data.myTasks
          .map((task) => `
            <div class="list-row">
              <div>
                <strong>${task.title}</strong>
                <div>${task.project.name}</div>
                <div>Due: ${task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No due date'}</div>
              </div>
              <span class="status-chip status-${task.status}">${task.status.replace('_', ' ')}</span>
            </div>
          `)
          .join('')}</div>
      </div>
    `;
  } catch (error) {
    app.innerHTML = `<div class="container"><div class="card"><p>Unable to load dashboard.</p></div></div>`;
  }
};

const renderProjects = async () => {
  document.title = 'TaskTrack | Projects';
  app.innerHTML = `
    <div class="container">
      <div class="card">
        <h2>Your projects</h2>
        <div id="projectList"></div>
      </div>
      <div class="card">
        <h3>New project</h3>
        <div class="form-grid">
          <input id="projectName" placeholder="Project name" />
          <textarea id="projectDescription" placeholder="Description"></textarea>
          <button id="createProjectBtn">Create project</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById('createProjectBtn').onclick = async () => {
    const name = document.getElementById('projectName').value.trim();
    const description = document.getElementById('projectDescription').value.trim();
    const card = app.querySelector('.card');
    try {
      await apiFetch('/projects', { method: 'POST', body: { name, description } });
      document.getElementById('projectName').value = '';
      document.getElementById('projectDescription').value = '';
      await renderProjects();
      showMessage(card, 'Project created successfully', 'success');
    } catch (error) {
      showMessage(card, error.error || error.message || 'Could not create project');
    }
  };

  await loadProjects();
};

const loadProjects = async () => {
  const projectList = document.getElementById('projectList');
  projectList.innerHTML = '<p>Loading projects...</p>';
  try {
    const projects = await apiFetch('/projects', { method: 'GET' });
    state.projects = projects;
    if (projects.length === 0) {
      projectList.innerHTML = '<p>No projects yet. Create one to get started.</p>';
      return;
    }

    projectList.innerHTML = projects
      .map(
        (project) => `
          <div class="list-row">
            <div>
              <strong>${project.name}</strong>
              <p>${project.description || 'No description'}</p>
            </div>
            <button onclick="navigate('project',{ projectId: ${project.id} })">View</button>
          </div>
        `
      )
      .join('');
  } catch (error) {
    projectList.innerHTML = '<p>Unable to load projects.</p>';
  }
};

const renderProject = async (projectId) => {
  document.title = 'TaskTrack | Project';
  app.innerHTML = `
    <div class="container">
      <div class="card">
        <button onclick="navigate('projects')" class="secondary">Back to projects</button>
        <h2 id="projectNameTitle">Project</h2>
        <p id="projectDescriptionText"></p>
      </div>
      <div class="grid grid-3" id="projectSummary"></div>
      <div class="card">
        <h3>Tasks</h3>
        <div id="taskList"></div>
        <div class="form-grid">
          <input id="taskTitle" placeholder="Task title" />
          <textarea id="taskDescription" placeholder="Task description"></textarea>
          <select id="taskPriority">
            <option value="medium">Medium priority</option>
            <option value="low">Low priority</option>
            <option value="high">High priority</option>
          </select>
          <input id="taskDueDate" type="date" />
          <select id="taskAssignee"></select>
          <button id="createTaskBtn">Add task</button>
        </div>
      </div>
      <div class="card">
        <h3>Team members</h3>
        <div id="memberList"></div>
        <div class="form-grid">
          <select id="memberUser"></select>
          <select id="memberRole">
            <option value="member">Member</option>
            <option value="admin">Admin</option>
          </select>
          <button id="addMemberBtn">Add member</button>
        </div>
      </div>
    </div>
  `;

  await reloadUsers();
  await loadProject(projectId);
};

const loadProject = async (projectId) => {
  const [users, project] = await Promise.all([
    reloadUsers(),
    apiFetch(`/projects/${projectId}`, { method: 'GET' })
  ]);

  state.currentProject = project;
  document.getElementById('projectNameTitle').textContent = project.name;
  document.getElementById('projectDescriptionText').textContent = project.description || 'No description';

  document.getElementById('taskAssignee').innerHTML = `
    <option value="">Unassigned</option>
    ${users
      .map((user) => `<option value="${user.id}">${user.name} (${user.email})</option>`)
      .join('')}
  `;

  const memberUser = document.getElementById('memberUser');
  memberUser.innerHTML = users
    .map((user) => `<option value="${user.id}">${user.name} (${user.email})</option>`)
    .join('');

  document.getElementById('createTaskBtn').onclick = async () => {
    const title = document.getElementById('taskTitle').value.trim();
    const description = document.getElementById('taskDescription').value.trim();
    const priority = document.getElementById('taskPriority').value;
    const due_date = document.getElementById('taskDueDate').value || null;
    const assigned_to = document.getElementById('taskAssignee').value || null;
    const card = app.querySelector('.card');

    try {
      await apiFetch(`/projects/${projectId}/tasks`, {
        method: 'POST',
        body: { title, description, priority, due_date, assigned_to }
      });
      document.getElementById('taskTitle').value = '';
      document.getElementById('taskDescription').value = '';
      document.getElementById('taskDueDate').value = '';
      await loadProject(projectId);
      showMessage(card, 'Task created successfully', 'success');
    } catch (error) {
      showMessage(card, error.error || error.message || 'Could not create task');
    }
  };

  document.getElementById('addMemberBtn').onclick = async () => {
    const user_id = Number(document.getElementById('memberUser').value);
    const role = document.getElementById('memberRole').value;
    const card = app.querySelector('.card');

    try {
      await apiFetch(`/projects/${projectId}/members`, {
        method: 'POST',
        body: { user_id, role }
      });
      await loadProject(projectId);
      showMessage(card, 'Member added successfully', 'success');
    } catch (error) {
      showMessage(card, error.error || error.message || 'Could not add member');
    }
  };

  renderTaskList(projectId, project.tasks || []);
  renderMemberList(projectId, project.members || []);
};

const renderTaskList = (projectId, tasks) => {
  const taskList = document.getElementById('taskList');
  taskList.innerHTML = tasks.length === 0 ? '<p>No tasks yet.</p>' : '';
  taskList.innerHTML += tasks
    .map(
      (task) => `
        <div class="list-row">
          <div>
            <strong>${task.title}</strong>
            <p>${task.description || ''}</p>
            <small>Assignee: ${task.assignee ? task.assignee.name : 'Unassigned'}</small>
            <small>Due: ${task.due_date ? new Date(task.due_date).toLocaleDateString() : 'None'}</small>
          </div>
          <div style="text-align:right;">
            <span class="status-chip status-${task.status}">${task.status.replace('_', ' ')}</span>
            <button onclick="updateTaskStatus(${projectId}, ${task.id}, '${task.status}')" class="secondary nav-button">Change</button>
            <button onclick="deleteTask(${projectId}, ${task.id})" class="danger nav-button">Delete</button>
          </div>
        </div>
      `
    )
    .join('');
};

window.updateTaskStatus = async (projectId, taskId, currentStatus) => {
  const nextStatus = currentStatus === 'pending' ? 'in_progress' : currentStatus === 'in_progress' ? 'completed' : 'pending';
  try {
    await apiFetch(`/projects/${projectId}/tasks/${taskId}`, {
      method: 'PUT',
      body: { status: nextStatus }
    });
    await loadProject(projectId);
  } catch (error) {
    alert(error.error || error.message || 'Unable to update task');
  }
};

window.deleteTask = async (projectId, taskId) => {
  if (!confirm('Remove this task?')) return;
  try {
    await apiFetch(`/projects/${projectId}/tasks/${taskId}`, {
      method: 'DELETE'
    });
    await loadProject(projectId);
  } catch (error) {
    alert(error.error || error.message || 'Unable to delete task');
  }
};

const renderMemberList = (projectId, members) => {
  const memberList = document.getElementById('memberList');
  memberList.innerHTML = members.length === 0 ? '<p>No collaborators yet.</p>' : '';
  memberList.innerHTML += members
    .map(
      (member) => `
        <div class="list-row">
          <div>
            <strong>${member.user.name}</strong>
            <p>${member.user.email}</p>
            <small>Role: ${member.role}</small>
          </div>
        </div>
      `
    )
    .join('');
};

const reloadUsers = async () => {
  try {
    const users = await apiFetch('/users', { method: 'GET' });
    state.users = users;
    return users;
  } catch (error) {
    state.users = [];
    return [];
  }
};

const init = async () => {
  renderNav();
  if (!state.token) {
    navigate('login');
    return;
  }

  try {
    const data = await apiFetch('/auth/me', { method: 'GET' });
    setUser(data);
    await reloadUsers();
    navigate('dashboard');
  } catch (error) {
    setToken(null);
    setUser(null);
    navigate('login');
  }
};

init();
