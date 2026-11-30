// Configuration
const API_URL = "/api"; // Use relative path if API is on same domain, or keep full URL

document.addEventListener("DOMContentLoaded", () => {
    console.log("App.js loaded and ready.");

    // Only run login check if the login section exists in the HTML
    if (document.getElementById('loginSection')) {
        checkLoginStatus();
    }

    // We REMOVED loadCourses() from auto-start because HomeController now does this!
});

// --- AUTHENTICATION LOGIC ---

async function handleLogin() {
    // Safety Check: Ensure elements exist before reading values
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');

    if (!emailInput || !passwordInput) return;

    const email = emailInput.value;
    const password = passwordInput.value;

    try {
        const response = await fetch(`${API_URL}/Auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        if (response.ok) {
            const data = await response.json();
            localStorage.setItem('token', data.token);
            localStorage.setItem('userName', data.userName);

            alert(`Welcome back, ${data.userName}!`);

            // Redirect to Home Page instead of manipulating DOM
            window.location.href = "/Home/Index";
        } else {
            const error = await response.text();
            alert("Login Failed: " + error);
        }
    } catch (err) {
        console.error("Connection Error:", err);
    }
}

function checkLoginStatus() {
    const token = localStorage.getItem('token');
    const loginSection = document.getElementById('loginSection');
    const logoutBtn = document.getElementById('logoutBtn');

    // Safety check
    if (!loginSection || !logoutBtn) return;

    if (token) {
        loginSection.style.display = 'none';
        logoutBtn.style.display = 'block';
    } else {
        loginSection.style.display = 'block';
        logoutBtn.style.display = 'none';
    }
}

function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    window.location.href = "/Home/Index";
}

// --- STUDENT PORTAL LOGIC (Only runs when explicitly called) ---

async function loadMyCourses() {
    const token = localStorage.getItem('token');
    if (!token) {
        alert("Please login first!");
        return;
    }

    const display = document.getElementById('mainDisplay');
    if (!display) return; // Stop if element is missing

    const response = await fetch(`${API_URL}/Enrollments/my-courses`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });

    const myCourses = await response.json();
    let html = '<h2 class="text-2xl font-bold mb-6">My Enrolled Courses</h2><div class="space-y-4">';

    myCourses.forEach(c => {
        html += `
            <div class="p-4 bg-green-50 border border-green-200 rounded flex justify-between items-center">
                <div>
                    <h4 class="font-bold">${c.courseTitle}</h4>
                    <p class="text-xs text-gray-500">Enrolled: ${new Date(c.enrolledAt).toLocaleDateString()}</p>
                </div>
                <button onclick="loadLessons(${c.courseId})" class="btn btn-sm btn-primary">View Lessons</button>
            </div>`;
    });

    display.innerHTML = html + '</div>';
}

async function loadLessons(courseId) {
    const display = document.getElementById('mainDisplay');

    const response = await fetch(`${API_URL}/Lessons/course/${courseId}`);
    const lessons = await response.json();

    let html = `<h2 class="text-xl font-bold mb-4">Lessons</h2><div class="list-group">`;
    lessons.forEach((l) => {
        html += `<div class="list-group-item">
                    <h5 class="mb-1">${l.title}</h5>
                    <p class="mb-1 text-muted">${l.content || 'No description'}</p>
                    ${l.videoUrl ? `<a href="${l.videoUrl}" target="_blank" class="btn btn-sm btn-outline-info">Watch Video</a>` : ''}
                 </div>`;
    });

    if (display) display.innerHTML = html + '</div><button onclick="loadMyCourses()" class="btn btn-secondary mt-3">Back to Courses</button>';
}