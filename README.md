# Personalized Learning Recommendation System

This project is a Full-Stack web application that acts as a personalized recommendation engine built without machine learning. It provides custom learning paths using a rule-based logic algorithm and a relational MySQL database. The system features user authentication, persistent progress tracking, and dynamic content filtering via a custom Node.js API.

## Core Features
* **Relational Database (MySQL):** Replaces basic browser storage with a robust database containing tables for `Courses`, `Users`, and a relational `CompletedCourses` table to permanently track user progress.
* **Smart SQL Exclusion Filter:** Utilizes advanced SQL querying (`WHERE id NOT IN`) at the database level to automatically filter out learning resources the user has already completed before they even reach the engine.
* **RESTful API Backend:** A custom Node.js (Express) server that acts as the bridge between the frontend and the database, handling secure user registration, login verification, and recommendation processing.
* **Interactive Multi-Page Interface:** A dynamic frontend built with HTML, CSS, and Vanilla JavaScript that seamlessly connects to the backend API to render personalized course cards in real-time.

## Project File Structure
* **`server.js`**: The Node.js backend server. Handles MySQL database connections, API routing (`/api/register`, `/api/login`, `/api/recommendations`), and the mathematical scoring logic.
* **`index.html`**: The visual frontend home page containing distinct Registration and Login forms.
* **`results.html`**: The dynamic feed page that queries the backend for the logged-in user's profile and displays the ranked course cards with a "Mark as Completed" feature.
* **`app.js`**: The frontend JavaScript that acts as the bridge, using the `fetch()` API to send and receive data from the Node.js server.
* **`style.css`**: The styling rules that provide a clean, centered, and modern visual layout across all pages.

## Rule-Based Scoring Logic
The recommendation engine calculates a relevance score for each available course rather than relying on complex ML algorithms. It evaluates candidate learning content by matching user preferences using a customized weighted mathematical formula:

**Score = (Topic Match x 3) + (High Rating [>= 4.7] x 2) + (Difficulty Match x 1)**

1. **Strict Topic Match (3 Points):** The engine checks if the course's subject exactly matches what the user explicitly wants to learn. If the topic does not match, the course instantly receives a score of 0 and is dropped.
2. **High Rating (2 Points):** Applies a quality threshold by awarding points only if the course has a rating of 4.7 or higher. This ensures that course quality can outrank an exact skill-level match.
3. **Difficulty Match (1 Point):** Compares the course's difficulty tag to the user's current skill level to appropriately challenge the student.

Courses that pass the strict topic filter are sorted in descending order based on this final score.

## How to Run the Project
1. **Database Setup:** 
   * Open MySQL Workbench and create the `learning_recommender` database.
   * Ensure the `Courses`, `Users`, and `CompletedCourses` tables are created and populated.
2. **Backend Setup:**
   * Open your project folder in a terminal.
   * Run `npm install express mysql2 cors` to install the required Node.js dependencies.
   * Start the server by running `node server.js`. You should see "Successfully connected to MySQL Database!".
3. **Frontend Execution:**
   * With the backend running, open the `index.html` file in any standard web browser (Chrome, Edge, Safari).
   * Register a new user or log in to generate your personalized learning feed.

## Project Team
* Shreya Garg (2501920100558)
* Shreya Gupta (2501920100559)
* Shreya Mamgain (2501920100560)
* Shreya Vimal (2501920100561)