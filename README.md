# AI Resume Analyzer

An AI-powered Resume Analyzer that allows users to upload resumes, extracts relevant information, stores it in MongoDB, and provides intelligent insights. Built using React, Node.js, Express, and MongoDB.

---

## Features

- Upload PDF resumes
- Resume parsing and text extraction
- Store resume data in MongoDB
- REST API using Express.js
- Modern React frontend
- Responsive UI
- Error handling
- Health check API

---

## Tech Stack

### Frontend
- React.js
- Axios
- CSS

### Backend
- Node.js
- Express.js
- Multer
- Mongoose
- CORS
- Dotenv

### Database
- MongoDB Atlas

---

## Project Structure

```
AI-Resume-Analyzer/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── .env
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── routes/
│   ├── uploads/
│   ├── server.js
│   ├── package.json
│   └── .env
│
└── README.md
```

---

## Installation

### Clone Repository

```bash
git clone https://github.com/AbhayPatange/ai-resume-analyzer.git
```

```bash
cd ai-resume-analyzer
```

---

## Backend Setup

Navigate to backend

```bash
cd backend
```

Install dependencies

```bash
npm install
```

Create a `.env` file

```env
PORT=5000

MONGODB_URI=your_mongodb_connection_string

NODE_ENV=development
```

Run backend

```bash
npm run dev
```

or

```bash
npm start
```

---

## Frontend Setup

Navigate to frontend

```bash
cd frontend
```

Install packages

```bash
npm install
```

Create `.env`

```env
REACT_APP_API_URL=http://localhost:5000/api
```

Start frontend

```bash
npm start
```

---

## Deployment

### Backend

Deploy on Render

For PDF and DOCX extraction, deploy the backend as a Docker web service with
`backend` as its root directory. The Dockerfile installs Node.js, Python, and
the Python packages listed in `backend/requirements.txt`. Use the Dockerfile's
default start command. A Node-only service running `npm install` does not
install the Python dependencies. Set the existing MongoDB connection string
in the service environment; never commit credentials.

Environment Variables

```
MONGODB_URI
NODE_ENV
PORT
```

---

### Frontend

Deploy on Vercel

Environment Variable

```
REACT_APP_API_URL=https://your-backend-url.onrender.com/api
```

---

## API Endpoints

### Health Check

```
GET /api/health
```

Response

```json
{
  "status": "ok",
  "message": "AI Resume Analyzer API is running"
}
```

---

## Screenshots

Add screenshots here.

```
Home Page

Upload Resume

Results Dashboard
```

---

## Future Improvements

- AI-powered resume scoring
- ATS compatibility score
- Job recommendations
- Resume improvement suggestions
- Authentication
- Dashboard analytics
- Multiple resume history

---

## Author

**Abhay Patange**

GitHub:
https://github.com/Abhaypatange

LinkedIn:
https://linkedin.com/in/abhaypatange

---

## License

This project is licensed under the MIT License.
