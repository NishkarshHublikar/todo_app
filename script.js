const supabaseUrl = "https://lojkgsoxehcqzixvfusd.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxvamtnc294ZWhjcXppeHZmdXNkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg1Nzk4MTYsImV4cCI6MjA4NDE1NTgxNn0.g-fmRoHSFpNqQuf67PF7bgLtLGNQkswI7TYZUgxzMT4";

const supabaseClient = supabase.createClient(
  supabaseUrl,
  supabaseKey
);

async function getUser() {
  const { data } = await supabaseClient.auth.getUser();
  return data.user;
}

async function signUp() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const { error } = await supabaseClient.auth.signUp({
    email,
    password
  });

  if (error) alert(error.message);
  else alert("Signup successful! Please login.");
}

async function signIn() {
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  const { error } = await supabaseClient.auth.signInWithPassword({
    email,
    password
  });

  if (error) alert(error.message);
  else initApp();
}

async function logout() {
  await supabaseClient.auth.signOut();
  location.reload();
}

async function initApp() {
  const user = await getUser();

  if (user) {
    document.getElementById("auth").style.display = "none";
    document.getElementById("app").style.display = "block";
    fetchTasks();
  } else {
    document.getElementById("auth").style.display = "block";
    document.getElementById("app").style.display = "none";
  }
}

async function fetchTasks() {
  const user = await getUser();
  if (!user) return;

  const { data, error } = await supabaseClient
    .from("todos")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) return;

  renderTasks(data);
}

async function addTask() {
  const input = document.getElementById("taskInput");
  if (!input.value.trim()) return;

  const user = await getUser();

  await supabaseClient.from("todos").insert([
    { task: input.value, user_id: user.id }
  ]);

  input.value = "";
  fetchTasks();
}

async function editTask(id, oldText) {
  const newText = prompt("Edit task", oldText);
  if (!newText) return;

  await supabaseClient
    .from("todos")
    .update({ task: newText })
    .eq("id", id);

  fetchTasks();
}

async function deleteTask(id) {
  await supabaseClient
    .from("todos")
    .delete()
    .eq("id", id);

  fetchTasks();
}

function renderTasks(tasks) {
  const list = document.getElementById("taskList");
  list.innerHTML = "";

  if (tasks.length === 0) {
    list.innerHTML = "<li style='text-align:center;'>No tasks yet</li>";
    return;
  }

  tasks.forEach(task => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span>${task.task}</span>
      <button onclick="editTask(${task.id}, '${task.task}')">Edit</button>
      <button onclick="deleteTask(${task.id})">Delete</button>
    `;
    list.appendChild(li);
  });
}

initApp();
