const API = "http://localhost:5000/api";

// ---------------- AUTH ----------------
async function register() {
  await fetch(API + "/auth/register", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      name: document.getElementById("name").value,
      email: document.getElementById("email").value,
      password: document.getElementById("password").value
    })
  });
  alert("Registered!");
}

async function login() {
  const res = await fetch(API + "/auth/login", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      email: document.getElementById("email").value,
      password: document.getElementById("password").value
    })
  });

  const data = await res.json();

  if (!data.token) return alert("Login failed");

  localStorage.setItem("token", data.token);
  localStorage.setItem("userId", data.user._id);

  window.location = "dashboard.html";
}

// ---------------- MEDIA RENDER ----------------
function renderMedia(filename) {
  if (filename.endsWith(".mp4") || filename.endsWith(".webm")) {
    return `
      <video width="120" controls>
        <source src="http://localhost:5000/uploads/${filename}" type="video/mp4">
      </video>
    `;
  }

  return `<img src="http://localhost:5000/uploads/${filename}" width="100">`;
}

// ---------------- UPLOAD ----------------
async function upload() {
  const file = document.getElementById("file").files[0];
  if (!file) return alert("Select file");

  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(API + "/media/upload", {
    method: "POST",
    headers: {
      userid: localStorage.getItem("userId")
    },
    body: formData
  });

  const data = await res.json();
  loadData();
}

// ---------------- LOAD DATA ----------------
async function loadData() {
  const res = await fetch(API + "/media", {
    headers: {
      userid: localStorage.getItem("userId")
    }
  });

  const data = await res.json();

  const table = document.getElementById("results");
  table.innerHTML = "";

  data.forEach(item => {
    table.innerHTML += `
      <tr>
        <td>${renderMedia(item.filename)}</td>
        <td>${item.result}</td>
        <td>${item.confidence}%</td>
        <td>
          <button onclick="deleteMedia('${item._id}')">Delete</button>
        </td>
      </tr>
    `;
  });
}

// ---------------- DELETE (FIXED) ----------------
async function deleteMedia(id) {
  await fetch(API + "/media/delete/" + id, {
    method: "DELETE"
  });

  loadData();
}

// ---------------- LIVE MATCHES ----------------
async function loadLive() {
  const div = document.getElementById("live");
  div.innerHTML = "Loading...";

  const res = await fetch(API + "/media/live");
  const data = await res.json();

  div.innerHTML = "";

  if (!data.data) {
    div.innerHTML = "No matches";
    return;
  }

  data.data.slice(0, 5).forEach(match => {
    div.innerHTML += `
      <div class="live-card">
        <h4>${match.name}</h4>
        <p>${match.status}</p>
      </div>
    `;
  });
}

// ---------------- INIT ----------------
if (window.location.pathname.includes("dashboard")) {
  window.onload = () => {
    loadData();
    loadLive();
  };
}

function logout() {
  localStorage.clear();
  window.location = "index.html";
}