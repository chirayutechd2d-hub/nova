const form = document.getElementById("chatForm");
const input = document.getElementById("messageInput");
const messagesEl = document.getElementById("messages");
const welcome = document.getElementById("welcome");
const sendButton = document.getElementById("sendButton");
const historyList = document.getElementById("historyList");
let chats = JSON.parse(localStorage.getItem("nova-chats") || "[]");
let currentId = null;
let busy = false;

function save() { localStorage.setItem("nova-chats", JSON.stringify(chats)); }
function currentChat() { return chats.find(c => c.id === currentId); }
function newChat() {
  currentId = null;
  messagesEl.innerHTML = "";
  welcome.hidden = false;
  renderHistory();
  input.focus();
}
function renderHistory() {
  historyList.innerHTML = "";
  chats.slice().reverse().forEach(chat => {
    const button = document.createElement("button");
    button.className = "history-item" + (chat.id === currentId ? " active" : "");
    button.textContent = chat.title || "New conversation";
    button.onclick = () => loadChat(chat.id);
    historyList.appendChild(button);
  });
}
function loadChat(id) {
  currentId = id;
  const chat = currentChat();
  messagesEl.innerHTML = "";
  welcome.hidden = true;
  chat.messages.forEach(m => addMessage(m.role, m.content));
  renderHistory();
  closeMobileMenu();
}
function escapeHtml(text) {
  return text.replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
}
function renderMarkdown(text) {
  if (window.marked && window.DOMPurify) {
    return DOMPurify.sanitize(marked.parse(text, { breaks: true }));
  }
  return escapeHtml(text).replace(/\n/g, "<br>");
}
function addMessage(role, content) {
  const row = document.createElement("article");
  row.className = `message ${role}`;
  const avatar = document.createElement("div");
  avatar.className = "message-avatar";
  avatar.textContent = role === "assistant" ? "✦" : "Y";
  const body = document.createElement("div");
  body.className = "message-body";
  body.innerHTML = renderMarkdown(content);
  row.append(avatar, body);
  messagesEl.appendChild(row);
  document.getElementById("conversation").scrollTop = document.getElementById("conversation").scrollHeight;
  return row;
}
function showTyping() {
  const row = document.createElement("article");
  row.className = "message assistant";
  row.id = "typing";
  row.innerHTML = '<div class="message-avatar">✦</div><div class="typing"><i></i><i></i><i></i></div>';
  messagesEl.appendChild(row);
  document.getElementById("conversation").scrollTop = document.getElementById("conversation").scrollHeight;
}
async function sendMessage(text) {
  if (busy || !text.trim()) return;
  busy = true; sendButton.disabled = true;
  welcome.hidden = true;
  if (!currentChat()) {
    currentId = crypto.randomUUID();
    chats.push({ id: currentId, title: text.trim().slice(0, 35), messages: [] });
  }
  const chat = currentChat();
  chat.messages.push({ role: "user", content: text.trim() });
  addMessage("user", text.trim());
  input.value = ""; input.style.height = "auto";
  save(); renderHistory(); showTyping();

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: chat.messages })
    });
    const data = await response.json();
    document.getElementById("typing")?.remove();
    if (!response.ok) throw new Error(data.error || "Something went wrong.");
    chat.messages.push({ role: "assistant", content: data.reply });
    addMessage("assistant", data.reply);
    save();
  } catch (error) {
    document.getElementById("typing")?.remove();
    addMessage("assistant", `**Couldn't get a response.** ${error.message}`);
  } finally {
    busy = false; sendButton.disabled = false; input.focus();
  }
}
form.addEventListener("submit", e => { e.preventDefault(); sendMessage(input.value); });
input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = Math.min(input.scrollHeight, 160) + "px";
});
input.addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); }
});
document.getElementById("newChat").onclick = newChat;
document.getElementById("clearChat").onclick = () => {
  if (currentChat()) {
    chats = chats.filter(c => c.id !== currentId);
    save();
  }
  newChat();
};
document.querySelectorAll(".suggestion").forEach(btn => btn.onclick = () => sendMessage(btn.dataset.prompt));
const sidebar = document.getElementById("sidebar");
const backdrop = document.getElementById("backdrop");
function closeMobileMenu() { sidebar.classList.remove("open"); backdrop.classList.remove("show"); }
document.getElementById("mobileMenu").onclick = () => { sidebar.classList.add("open"); backdrop.classList.add("show"); };
backdrop.onclick = closeMobileMenu;
renderHistory();
