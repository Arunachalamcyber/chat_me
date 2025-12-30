// 🔹 Firebase CDN imports (FOR BROWSER)
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import {
  getDatabase,
  ref,
  push,
  onChildAdded,
  onChildRemoved,
  onDisconnect,
  set,
  onValue,
  remove,
  get
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-database.js";

// 🔹 Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAVqpLGvmPVHxawubxymJv7qOupDSsRWYo",
  authDomain: "chat-me-70241.firebaseapp.com",
  databaseURL: "https://chat-me-70241-default-rtdb.firebaseio.com",
  projectId: "chat-me-70241",
  storageBucket: "chat-me-70241.firebasestorage.app",
  messagingSenderId: "292121457446",
  appId: "1:292121457446:web:325e3ed355af93f62507e7"
};

// 🔹 Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// 🔹 Get user & room
const user = localStorage.getItem("chatUser");
const room = localStorage.getItem("chatRoom");

// 🔹 Safety check
if (!user || !room) {
  alert("Session expired. Please login again.");
  window.location.href = "index.html";
}

// 🔹 Database references
const roomRef = ref(db, `rooms/${room}`);
const onlineRef = ref(db, `online/${room}/${user}`);

// 🔹 PREVENT DUPLICATE USER IN SAME ROOM
get(onlineRef).then((snapshot) => {
  if (snapshot.exists()) {
    alert("This username is already active in this room. Please use a different name.");
    localStorage.clear();
    window.location.href = "index.html";
  } else {
    // Mark user online
    set(onlineRef, true);
    onDisconnect(onlineRef).remove();
  }
});

// 🔹 SEND MESSAGE
window.sendMessage = function () {
  const input = document.getElementById("message");
  if (!input.value.trim()) return;

  push(roomRef, {
    user: user,
    text: input.value,
    time: new Date().toLocaleTimeString()
  });

  input.value = "";
};

// 🔹 RECEIVE MESSAGES (REAL-TIME)
onChildAdded(roomRef, (snapshot) => {
  const data = snapshot.val();
  const msgKey = snapshot.key;

  const div = document.createElement("div");
  div.className = "message " + (data.user === user ? "my-msg" : "other-msg");
  div.id = msgKey;

  let deleteBtn = "";
  if (data.user === user) {
    deleteBtn = `<span class="delete-btn" onclick="deleteMessage('${msgKey}')">❌</span>`;
  }

  div.innerHTML = `
    <b>${data.user}</b> ${deleteBtn}<br>
    ${data.text}<br>
    <small>${data.time}</small>
  `;

  document.getElementById("chatBox").appendChild(div);
  document.getElementById("chatBox").scrollTop =
    document.getElementById("chatBox").scrollHeight;
});

// 🔹 DELETE MESSAGE (OWNER ONLY)
window.deleteMessage = function (msgKey) {
  if (!confirm("Delete this message?")) return;
  remove(ref(db, `rooms/${room}/${msgKey}`));
};

// 🔹 REMOVE MESSAGE FROM UI WHEN DELETED
onChildRemoved(roomRef, (snapshot) => {
  const msg = document.getElementById(snapshot.key);
  if (msg) msg.remove();
});

// 🔹 SHOW ONLINE USERS
const onlineUsersSpan = document.getElementById("onlineUsers");

onValue(ref(db, `online/${room}`), (snapshot) => {
  const users = snapshot.val();
  onlineUsersSpan.innerText = users
    ? Object.keys(users).join(", ")
    : "None";
});
