# EdVyro Internship Board API – Task 2

## REST API and Persistent Data

### Project Overview
This project is a REST API developed using Node.js, Express.js, and SQLite. It manages internship records with persistent database storage.

The API supports creating, viewing, updating, deleting, searching, and filtering internship records.

### Technologies Used
- Node.js
- Express.js
- SQLite
- JavaScript
- REST API

### Features
- Create new internship records.
- View all internship records.
- View internship details by ID.
- Update existing internship records.
- Delete internship records.
- Search internships by title and skills.
- Filter internships by domain and work mode.
- Pagination support.
- Input validation and error handling.
- Persistent data storage using SQLite.

### Project Structure

```text
EdVyro-Task-2/
├── src/
│   ├── app.js
│   ├── db.js
│   ├── server.js
│   └── validate.js
├── db/
│   └── schema.sql
├── data/
│   └── internships.json
├── test/
│   └── api.test.js
├── reference/
├── package.json
├── .env.example
└── .gitignore
```

### Installation and Setup

1. Clone the repository:

```bash
git clone https://github.com/supriyamb19/EdVyro-Task-2.git
```

2. Navigate to the project folder:

```bash
cd EdVyro-Task-2
```

3. Install dependencies:

```bash
npm install
```

4. Seed the database:

```bash
npm run seed
```

5. Start the server:

```bash
npm start
```

The API runs on:

```text
http://localhost:4000
```

### API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Health check |
| GET | /api/internships | Get all internships |
| GET | /api/internships/:id | Get internship by ID |
| POST | /api/internships | Create internship |
| PATCH | /api/internships/:id | Update internship |
| DELETE | /api/internships/:id | Delete internship |

### Search and Pagination

Example:

```text
GET /api/internships?q=developer&page=1&pageSize=10
```

### Testing

Run the API tests using:

```bash
npm test
```

### Database

SQLite is used to store internship records permanently within the application environment.

### Project Purpose

This project was developed as part of the **EdVyro Full Stack Development Internship – Task 2**.

### Developer

**Supriya M B**

GitHub: https://github.com/supriyamb19

---

**Task:** REST API and Persistent Data  
**Internship:** EdVyro Full Stack Development Internship
