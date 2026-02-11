/* ==========================================
   STUDENT TASK MANAGER - JAVASCRIPT
   ========================================== */

// API Configuration
const API_BASE_URL = 'http://localhost:3000/api/tasks';

// DOM Elements
const taskInput = document.getElementById('task-input');
const deadlineInput = document.getElementById('deadline-input');
const addBtn = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const loadingIndicator = document.getElementById('loading');
const errorMessage = document.getElementById('error-message');

// ==========================================
// Event Listeners
// ==========================================

// Add task on button click
addBtn.addEventListener('click', handleAddTask);

// Add task on Enter key press
taskInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    handleAddTask();
  }
});

// ==========================================
// Main Functions
// ==========================================

/**
 * Fetch all tasks from the API and display them
 */
async function fetchAndDisplayTasks() {
  try {
    showLoadingState(true);
    hideErrorMessage();

    const response = await fetch(API_BASE_URL);

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    const tasks = await response.json();

    // Display tasks or empty state
    if (tasks.length === 0) {
      displayEmptyState();
    } else {
      displayTasks(tasks);
    }
  } catch (error) {
    console.error('Error fetching tasks:', error);
    showErrorMessage('Failed to load tasks. Please try again.');
    displayEmptyState();
  } finally {
    showLoadingState(false);
  }
}

/**
 * Handle adding a new task
 */
async function handleAddTask() {
  const title = taskInput.value.trim();
  const deadline = deadlineInput.value;

  // Validate inputs
  if (!title) {
    showErrorMessage('Please enter a task title.');
    return;
  }

  if (!deadline) {
    showErrorMessage('Please select a deadline.');
    return;
  }

  try {
    showLoadingState(true);
    hideErrorMessage();

    // Send POST request to add task
    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: title,
        deadline: deadline,
        completed: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    // Clear inputs
    taskInput.value = '';
    deadlineInput.value = '';

    // Refresh task list
    await fetchAndDisplayTasks();
  } catch (error) {
    console.error('Error adding task:', error);
    showErrorMessage('Failed to add task. Please try again.');
  } finally {
    showLoadingState(false);
  }
}

/**
 * Handle toggling task completion status
 * @param {string} taskId - The ID of the task
 * @param {boolean} currentStatus - Current completion status
 */
async function handleToggleComplete(taskId, currentStatus) {
  try {
    showLoadingState(true);
    hideErrorMessage();

    // Send PUT request to update task status
    const response = await fetch(`${API_BASE_URL}/${taskId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        completed: !currentStatus,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    // Refresh task list
    await fetchAndDisplayTasks();
  } catch (error) {
    console.error('Error toggling task completion:', error);
    showErrorMessage('Failed to update task. Please try again.');
  } finally {
    showLoadingState(false);
  }
}

/**
 * Handle deleting a task
 * @param {string} taskId - The ID of the task to delete
 */
async function handleDeleteTask(taskId) {
  // Confirm deletion
  if (!confirm('Are you sure you want to delete this task?')) {
    return;
  }

  try {
    showLoadingState(true);
    hideErrorMessage();

    // Send DELETE request
    const response = await fetch(`${API_BASE_URL}/${taskId}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    // Refresh task list
    await fetchAndDisplayTasks();
  } catch (error) {
    console.error('Error deleting task:', error);
    showErrorMessage('Failed to delete task. Please try again.');
  } finally {
    showLoadingState(false);
  }
}

// ==========================================
// Display Functions
// ==========================================

/**
 * Display tasks in the task list
 * @param {Array} tasks - Array of task objects
 */
function displayTasks(tasks) {
  // Clear the task list
  taskList.innerHTML = '';

  // Hide empty state
  emptyState.classList.add('hidden');

  // Create and append task items
  tasks.forEach((task) => {
    const taskItem = createTaskElement(task);
    taskList.appendChild(taskItem);
  });
}

/**
 * Create a task list item element
 * @param {Object} task - Task object
 * @returns {HTMLElement} Task item element
 */
function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = `task-item ${task.completed ? 'completed' : ''}`;
  li.dataset.taskId = task.id;

  // Format deadline date
  const formattedDate = formatDate(task.deadline);

  // Create task HTML
  li.innerHTML = `
    <!-- Checkbox for marking completed -->
    <input 
      type="checkbox" 
      class="task-checkbox" 
      ${task.completed ? 'checked' : ''} 
      onchange="handleToggleComplete('${task.id}', ${task.completed})"
    />

    <!-- Task content -->
    <div class="task-content">
      <div class="task-title">${escapeHtml(task.title)}</div>
      <div class="task-deadline">📅 ${formattedDate}</div>
    </div>

    <!-- Action buttons -->
    <div class="task-actions">
      <button 
        class="btn btn-success" 
        onclick="handleToggleComplete('${task.id}', ${task.completed})"
        title="Toggle completion"
      >
        ${task.completed ? '↩️ Undo' : '✓ Done'}
      </button>
      <button 
        class="btn btn-danger" 
        onclick="handleDeleteTask('${task.id}')"
        title="Delete task"
      >
        🗑️ Delete
      </button>
    </div>
  `;

  return li;
}

/**
 * Display empty state message
 */
function displayEmptyState() {
  taskList.innerHTML = '';
  emptyState.classList.remove('hidden');
}

// ==========================================
// Utility Functions
// ==========================================

/**
 * Format date string to readable format
 * @param {string} dateString - Date string (YYYY-MM-DD)
 * @returns {string} Formatted date
 */
function formatDate(dateString) {
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('en-US', options);
}

/**
 * Escape HTML special characters to prevent XSS
 * @param {string} text - Text to escape
 * @returns {string} Escaped text
 */
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

/**
 * Show/hide loading indicator
 * @param {boolean} isLoading - Show or hide loading state
 */
function showLoadingState(isLoading) {
  if (isLoading) {
    loadingIndicator.classList.remove('hidden');
  } else {
    loadingIndicator.classList.add('hidden');
  }
}

/**
 * Show error message
 * @param {string} message - Error message to display
 */
function showErrorMessage(message) {
  errorMessage.textContent = message;
  errorMessage.classList.remove('hidden');
}

/**
 * Hide error message
 */
function hideErrorMessage() {
  errorMessage.classList.add('hidden');
  errorMessage.textContent = '';
}

// ==========================================
// Initialize Application
// ==========================================

/**
 * Initialize the application when DOM is ready
 */
document.addEventListener('DOMContentLoaded', () => {
  // Set minimum date to today
  const today = new Date().toISOString().split('T')[0];
  deadlineInput.min = today;

  // Load tasks on page load
  fetchAndDisplayTasks();
});
