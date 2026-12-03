// ==========================================
// PAGE 1 LOGIC: index.html (LOGIN & REGISTER)
// ==========================================
const loginBtn = document.getElementById('login-btn');
const registerBtn = document.getElementById('register-btn');

if (loginBtn && registerBtn) {
    
    // --- 1. HANDLE EXISTING USER LOGIN ---
    loginBtn.addEventListener('click', () => {
        const name = document.getElementById('login-name').value;

        fetch('http://localhost:3000/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: name })
        })
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                // Show error message if user doesn't exist
                document.getElementById('login-message').innerText = data.error;
                document.getElementById('login-message').style.color = "red";
            } else {
                // Save their unique database ID to memory and jump to results
                localStorage.setItem('userId', data.userId);
                window.location.href = 'results.html';
            }
        });
    });

    // --- 2. HANDLE NEW USER REGISTRATION ---
    registerBtn.addEventListener('click', () => {
        const name = document.getElementById('reg-name').value;
        const topic = document.getElementById('reg-topic').value;
        const level = document.getElementById('reg-level').value;

        fetch('http://localhost:3000/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: name, target_topic: topic, current_level: level })
        })
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                document.getElementById('reg-message').innerText = data.error;
                document.getElementById('reg-message').style.color = "red";
            } else {
                // Save their new database ID to memory and jump to results
                localStorage.setItem('userId', data.userId);
                window.location.href = 'results.html';
            }
        });
    });
}

// ==========================================
// PAGE 2 LOGIC: results.html
// ==========================================
const feedContainer = document.getElementById('recommendation-feed');

if (feedContainer) {
    // 1. Grab the logged-in user's ID from memory
    let userId = localStorage.getItem('userId');

    if (!userId) {
        feedContainer.innerHTML = '<p style="text-align: center; color: red;">Error: You are not logged in. Please go back.</p>';
    } else {
        feedContainer.innerHTML = '<p style="text-align: center;">Querying MySQL Database...</p>';

        // 2. Ask the backend for recommendations using ONLY the userId
        fetch('http://localhost:3000/api/recommendations', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: userId })
        })
        .then(response => response.json())
        .then(topCourses => {
            feedContainer.innerHTML = '';

            if (topCourses.length === 0) {
                feedContainer.innerHTML = '<p style="text-align: center; color: #7f8c8d;">No fresh courses found. You might have completed them all!</p>';
            } else {
                // 3. Generate the visual cards with a "Mark as Completed" button
                topCourses.forEach(course => {
                    let cardHTML = `
                        <div style="background: #ffffff; border: 1px solid #e1e8ed; padding: 20px; margin-bottom: 15px; border-radius: 6px; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                            <h3 style="margin-bottom: 10px; color: #2c3e50;">${course.title}</h3>
                            <p style="margin-bottom: 5px; color: #34495e;"><strong>Topic:</strong> ${course.topic} | <strong>Level:</strong> ${course.difficulty}</p>
                            <p style="margin-bottom: 15px; color: #34495e;"><strong>Rating:</strong> ${course.rating} / 5.0 | <strong>Match Score:</strong> ${course.matchScore} pts</p>
                            
                            <a href="${course.link}" target="_blank" style="background-color: #3498db; color: white; padding: 8px 15px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block; margin-right: 10px;">Start Learning</a>
                            
                            <button onclick="markCompleted(${course.id})" style="background-color: #2ecc71; color: white; padding: 8px 15px; border: none; border-radius: 4px; font-weight: bold; cursor: pointer;">Mark as Completed</button>
                        </div>
                    `;
                    feedContainer.innerHTML += cardHTML;
                });
            }
        });
    }
}

// ==========================================
// COURSE COMPLETION LOGIC
// ==========================================
function markCompleted(courseId) {
    let userId = localStorage.getItem('userId');
    
    // Save the completed course directly to MySQL
    fetch('http://localhost:3000/api/complete-course', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: userId, courseId: courseId })
    })
    .then(response => response.json())
    .then(data => {
        alert("Course completed! Refreshing your feed...");
        location.reload(); // Refresh the page to trigger the SQL exclusion filter
    });
}