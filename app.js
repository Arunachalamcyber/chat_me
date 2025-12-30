// LOGIN
function login() {
  const name = document.getElementById("username").value;
  if (!name) return alert("Enter your name");
  localStorage.setItem("chatUser", name);
  window.location.href = "rooms.html";
}

// CREATE / JOIN ROOM
function createRoom() {
  const room = document.getElementById("roomName").value;
  if (!room) return alert("Enter room name");
  localStorage.setItem("chatRoom", room);
  window.location.href = "chat.html";
}

// CHAT PAGE
if (window.location.pathname.includes("chat.html")) {
  const room = localStorage.getItem("chatRoom");
  document.getElementById("roomBadge").innerText = room;
}

// DEMO MESSAGE (Local)
function sendMessage() {
  const input = document.getElementById("message");
  if (!input.value) return;

  const div = document.createElement("div");
  div.className = "message my-msg";
  div.innerText = input.value;

  document.getElementById("chatBox").appendChild(div);
  input.value = "";
}
