const rooms = [
  { id: 1, name: "301", capacity: 30 },
  { id: 2, name: "405", capacity: 25 },
  { id: 3, name: "502", capacity: 40 }
];

let bookings = [{
  id: 1, roomId: 1, studentName: "Alex",
  date: "2026-12-10", startTime: "10:00", endTime: "11:30"
}];

const $ = id => document.getElementById(id);
const today = new Date();
const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0,10);
$("bookingDate").min = localDate;
$("bookingDate").value = localDate;

function toMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}
function isRoomAvailable(list, candidate) {
  return !list.some(item => item.roomId === candidate.roomId &&
    item.date === candidate.date &&
    toMinutes(candidate.startTime) < toMinutes(item.endTime) &&
    toMinutes(candidate.endTime) > toMinutes(item.startTime));
}
function roomName(id) {
  return rooms.find(room => room.id === Number(id))?.name ?? "—";
}
function renderRooms() {
  const query = $("searchInput").value.trim().toLowerCase();
  const minCapacity = Number($("capacitySelect").value);
  const filtered = rooms.filter(room =>
    (room.name.toLowerCase().includes(query) || String(room.id).includes(query)) &&
    room.capacity >= minCapacity
  );
  $("resultCount").textContent = `${filtered.length} аудитория көрсетілді`;
  $("roomGrid").innerHTML = filtered.length ? filtered.map(room => {
    const isBusy = bookings.some(b => b.roomId === room.id && b.date === $("bookingDate").value);
    return `<article class="room-card">
      <div class="room-card-top"><span class="room-number">№${room.name}</span>
      <span class="status ${isBusy ? "status-busy" : "status-free"}">${isBusy ? "Брондау бар" : "Қолжетімді"}</span></div>
      <p>Университет аудиториясы</p>
      <div class="room-meta"><span>Сыйымдылығы</span><strong>${room.capacity} орын</strong></div>
      <button type="button" data-room="${room.id}">Осы аудиторияны таңдау →</button>
    </article>`;
  }).join("") : `<p class="empty-state">Сұранысқа сәйкес аудитория табылмады.</p>`;
  document.querySelectorAll("[data-room]").forEach(button => {
    button.addEventListener("click", () => {
      $("roomSelect").value = button.dataset.room;
      $("booking").scrollIntoView({behavior:"smooth"});
    });
  });
}
function renderRoomOptions() {
  $("roomSelect").innerHTML = rooms.map(room =>
    `<option value="${room.id}">№${room.name} — ${room.capacity} орын</option>`
  ).join("");
}
function renderBookings() {
  const sorted = [...bookings].sort((a,b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));
  $("bookingCount").textContent = `${bookings.length} брондау`;
  $("bookingTable").innerHTML = sorted.map(item => `<tr>
    <td>№${roomName(item.roomId)}</td><td>${escapeHtml(item.studentName)}</td>
    <td>${item.date}</td><td>${item.startTime}–${item.endTime}</td>
    <td><span class="table-status">Расталған</span></td></tr>`).join("");
}
function escapeHtml(value) {
  return value.replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
$("searchInput").addEventListener("input", renderRooms);
$("capacitySelect").addEventListener("change", renderRooms);
$("resetBtn").addEventListener("click", () => {
  $("searchInput").value = "";
  $("capacitySelect").value = "0";
  renderRooms();
});
$("bookingDate").addEventListener("change", renderRooms);

$("bookingForm").addEventListener("submit", event => {
  event.preventDefault();
  const candidate = {
    id: Math.max(0, ...bookings.map(b => b.id)) + 1,
    roomId: Number($("roomSelect").value),
    studentName: $("studentName").value.trim(),
    date: $("bookingDate").value,
    startTime: $("startTime").value,
    endTime: $("endTime").value
  };
  const message = $("formMessage");
  message.className = "form-message";
  if (!candidate.studentName) {
    message.textContent = "Студенттің аты-жөнін енгізіңіз.";
    message.classList.add("error"); return;
  }
  if (!candidate.date || !candidate.startTime || !candidate.endTime ||
      toMinutes(candidate.startTime) >= toMinutes(candidate.endTime)) {
    message.textContent = "Уақыт аралығы дұрыс емес. Басталу уақыты аяқталудан ерте болуы керек.";
    message.classList.add("error"); return;
  }
  if (!rooms.some(room => room.id === candidate.roomId)) {
    message.textContent = "Аудитория табылмады.";
    message.classList.add("error"); return;
  }
  if (!isRoomAvailable(bookings, candidate)) {
    message.textContent = "Бұл уақытта аудитория бос емес. Басқа уақытты таңдаңыз.";
    message.classList.add("error"); return;
  }
  bookings = [...bookings, candidate];
  message.textContent = `Сәтті! №${roomName(candidate.roomId)} аудиториясы ${candidate.date} күні ${candidate.startTime}–${candidate.endTime} аралығына брондалды.`;
  message.classList.add("success");
  $("studentName").value = "";
  renderBookings();
  renderRooms();
});

renderRoomOptions();
renderRooms();
renderBookings();
