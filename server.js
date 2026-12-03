const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// 1. MySQL Connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root', 
    password: 'Sh$ya@211106', // <-- REMEMBER TO PUT YOUR MYSQL PASSWORD HERE IF YOU HAVE ONE!
    database: 'learning_recommender'
});

db.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('Successfully connected to MySQL Database!');
});

// ==========================================
// 2. REGISTRATION ROUTE
// ==========================================
app.post('/api/register', (req, res) => {
    const { name, target_topic, current_level } = req.body;
    const sql = "INSERT INTO Users (name, target_topic, current_level) VALUES (?, ?, ?)";
    
    db.query(sql, [name, target_topic, current_level], (err, result) => {
        if (err) return res.status(500).json({ error: 'Failed to register' });
        res.json({ message: "Registration successful!", userId: result.insertId });
    });
});

// ==========================================
// 3. LOGIN ROUTE
// ==========================================
app.post('/api/login', (req, res) => {
    const { name } = req.body;
    const sql = "SELECT * FROM Users WHERE name = ?";
    
    db.query(sql, [name], (err, results) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        if (results.length === 0) return res.status(401).json({ error: 'User not found.' });
        res.json({ message: "Login successful!", userId: results[0].id });
    });
});

// ==========================================
// 4. MARK COURSE COMPLETED ROUTE
// ==========================================
app.post('/api/complete-course', (req, res) => {
    const { userId, courseId } = req.body;
    const sql = "INSERT IGNORE INTO CompletedCourses (user_id, course_id) VALUES (?, ?)";
    
    db.query(sql, [userId, courseId], (err, result) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        res.json({ message: "Course completed!" });
    });
});

// ==========================================
// 5. SCORING MATH
// ==========================================
function calculateScore(course, userTopic, userLevel) {
    let score = 0;
    if (course.topic !== userTopic) {
        return 0; // Strict filter
    } else {
        score += 3;
    }
    if (course.rating >= 4.7) {
        score += 2;
    }
    if (course.difficulty === userLevel) {
        score += 1;
    }
    return score;
}

// ==========================================
// 6. GET RECOMMENDATIONS ROUTE
// ==========================================
app.post('/api/recommendations', (req, res) => {
    const { userId } = req.body;

    // A. Look up the user's profile in MySQL
    db.query('SELECT target_topic, current_level FROM Users WHERE id = ?', [userId], (err, userResults) => {
        if (err || userResults.length === 0) return res.status(500).json({ error: 'User not found' });

        const userTopic = userResults[0].target_topic;
        const userLevel = userResults[0].current_level;

        // B. Get all courses EXCEPT the completed ones
        const sql = `SELECT * FROM Courses WHERE id NOT IN (SELECT course_id FROM CompletedCourses WHERE user_id = ?)`;

        db.query(sql, [userId], (err, courses) => {
            if (err) return res.status(500).json({ error: 'Database error' });

            let recommendations = [];
            courses.forEach(course => {
                let score = calculateScore(course, userTopic, userLevel);
                if (score > 0) {
                    recommendations.push({ ...course, matchScore: score });
                }
            });

            // C. Rank by score
            recommendations.sort((a, b) => {
                if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
                return b.rating - a.rating;
            });

            res.json(recommendations);
        });
    });
});

// Start the server
app.listen(3000, () => {
    console.log('Backend server is running on http://localhost:3000');
});