
// STORAGE
function getData(key, fallback) {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
}

function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

// DEFAULT DATA
const events = [
    { id: 1, name: "Technical Symposium", date: "15 December", description: "Explore technology and innovation." },
    { id: 2, name: "Cultural Fest", date: "20 December", description: "Music, dance and cultural activities." },
    { id: 3, name: "Hackathon", date: "25 December", description: "Build creative projects with your team." }
];

const clubs = ["Coding Club", "Music Club", "Dance Club"];

let currentUser = getData("currentUser", null);
let registrations = getData("registrations", []);
let joinedClubs = getData("joinedClubs", []);
let notices = getData("notices", [
    "Semester examination updates will be announced soon.",
    "Hackathon registration is open.",
    "Cultural club auditions are coming soon."
]);

// LOGIN
function showLogin() {
    document.getElementById("loginModal").classList.remove("hidden");
}

function closeLogin() {
    document.getElementById("loginModal").classList.add("hidden");
}

function login() {
    const name = document.getElementById("studentName").value.trim();
    const email = document.getElementById("studentEmail").value.trim();
    const password = document.getElementById("studentPassword").value;

    if (!name || !email || !password) {
        alert("Please fill all fields.");
        return;
    }

    if (password.length < 6) {
        alert("Password must contain at least 6 characters.");
        return;
    }

    currentUser = { name, email };

    saveData("currentUser", currentUser);

    closeLogin();
    updateDashboard();

    alert("Welcome " + name + "!");
}

function logout() {
    currentUser = null;
    localStorage.removeItem("currentUser");
    updateDashboard();
}

// DASHBOARD
function updateDashboard() {
    const dashboard = document.getElementById("dashboard");
    const loginBtn = document.getElementById("loginBtn");

    if (currentUser) {
        dashboard.classList.remove("hidden");
        document.getElementById("welcome").textContent =
            "Welcome, " + currentUser.name;

        document.getElementById("eventCount").textContent =
            registrations.filter(x => x.email === currentUser.email).length;

        document.getElementById("clubCount").textContent =
            joinedClubs.filter(x => x.email === currentUser.email).length;

        loginBtn.textContent = "My Account";
        loginBtn.onclick = () =>
            dashboard.scrollIntoView({ behavior: "smooth" });
    } else {
        dashboard.classList.add("hidden");
        loginBtn.textContent = "Login";
        loginBtn.onclick = showLogin;
    }
}

// EVENTS
function renderEvents() {
    const search = document.getElementById("eventSearch").value.toLowerCase();
    const eventList = document.getElementById("eventList");

    eventList.innerHTML = "";

    events.filter(e => e.name.toLowerCase().includes(search))
        .forEach(e => {
            const registered = currentUser &&
                registrations.some(x =>
                    x.id === e.id && x.email === currentUser.email
                );

            const card = document.createElement("div");
            card.className = "card";

            const title = document.createElement("h3");
            title.textContent = e.name;

            const description = document.createElement("p");
            description.textContent = e.description;

            const date = document.createElement("p");
            date.textContent = "Date: " + e.date;

            const button = document.createElement("button");
            button.textContent = registered ? "Cancel Registration" : "Register";

            button.onclick = () => registerEvent(e.id);

            card.append(title, description, date, button);
            eventList.appendChild(card);
        });
}

function registerEvent(id) {
    if (!currentUser) {
        alert("Please login first.");
        showLogin();
        return;
    }

    const exists = registrations.some(x =>
        x.id === id && x.email === currentUser.email
    );

    if (exists) {
        registrations = registrations.filter(x =>
            !(x.id === id && x.email === currentUser.email)
        );
        alert("Registration cancelled.");
    } else {
        registrations.push({
            id: id,
            email: currentUser.email
        });
        alert("Event registration successful!");
    }

    saveData("registrations", registrations);
    renderEvents();
    updateDashboard();
}

// CLUBS
function renderClubs() {
    const list = document.getElementById("clubList");
    list.innerHTML = "";

    clubs.forEach(club => {
        const joined = currentUser &&
            joinedClubs.some(x =>
                x.name === club && x.email === currentUser.email
            );

        const card = document.createElement("div");
        card.className = "card";

        const title = document.createElement("h3");
        title.textContent = club;

        const button = document.createElement("button");
        button.textContent = joined ? "Leave Club" : "Join Club";

        button.onclick = () => joinClub(club);

        card.append(title, button);
        list.appendChild(card);
    });
}

function joinClub(club) {
    if (!currentUser) {
        alert("Please login first.");
        showLogin();
        return;
    }

    const exists = joinedClubs.some(x =>
        x.name === club && x.email === currentUser.email
    );

    if (exists) {
        joinedClubs = joinedClubs.filter(x =>
            !(x.name === club && x.email === currentUser.email)
        );
        alert("You left " + club);
    } else {
        joinedClubs.push({
            name: club,
            email: currentUser.email
        });
        alert("Successfully joined " + club);
    }

    saveData("joinedClubs", joinedClubs);
    renderClubs();
    updateDashboard();
}

// NOTICES
function renderNotices() {
    const list = document.getElementById("noticeList");
    list.innerHTML = "";

    notices.forEach((notice, index) => {
        const box = document.createElement("div");
        box.className = "notice";

        const text = document.createElement("span");
        text.textContent = "📢 " + notice;

        const button = document.createElement("button");
        button.textContent = "Delete";
        button.onclick = () => deleteNotice(index);

        box.append(text, button);
        list.appendChild(box);
    });
}

function addNotice() {
    if (!currentUser) {
        alert("Please login first.");
        showLogin();
        return;
    }

    const input = document.getElementById("noticeInput");
    const value = input.value.trim();

    if (!value) {
        alert("Enter a notice.");
        return;
    }

    notices.push(value);
    saveData("notices", notices);

    input.value = "";
    renderNotices();
}

function deleteNotice(index) {
    if (!currentUser) return;

    if (!confirm("Delete this notice?")) return;

    notices.splice(index, 1);
    saveData("notices", notices);
    renderNotices();
}

// CONTACT FORM
document.getElementById("contactForm")
.addEventListener("submit", function(event) {
    event.preventDefault();

    const messages = getData("messages", []);

    messages.push({
        name: document.getElementById("contactName").value,
        email: document.getElementById("contactEmail").value,
        message: document.getElementById("contactMessage").value
    });

    saveData("messages", messages);

    alert("Your message has been saved successfully!");
    this.reset();
});

// INITIALIZE WEBSITE
renderEvents();
renderClubs();
renderNotices();
updateDashboard();
