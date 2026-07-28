# Python HR System Backend 🚀

This is the Python mirror of the Node.js backend, implementing identical business logic using Flask and PyMongo.

## Setup Instructions

### 1. Create Virtual Environment
```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 2. Install Dependencies
```bash
pip install -r requirements.txt
```

### 3. Configure Environment
Copy `.env.example` to `.env` and set:
```
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/hrdb
PORT=5050
GEMINI_API_KEY=your_google_gemini_api_key
JWT_SECRET=your_jwt_secret_key
```

### 4. Run Server
```bash
python app.py
```
Server runs on `http://localhost:5050`

## Project Structure

```
backend-python/
├── app.py                    # Flask app entry point
├── .env                      # Environment variables
├── requirements.txt          # Python dependencies
├── config/
│   └── db.py                # MongoDB connection
├── models/
│   └── __init__.py          # 6 MongoDB models
├── controllers/
│   ├── __init__.py
│   ├── auth_controller.py   # Login/Register
│   ├── hr_controller.py     # HR operations (15 functions)
│   └── employee_controller.py # Chatbot + direct access (5 functions)
├── routes/
│   ├── __init__.py
│   ├── auth_routes.py       # /api/auth/* endpoints
│   ├── hr_routes.py         # /api/hr/* endpoints
│   └── employee_routes.py   # /api/employee/* endpoints
└── security/
    ├── __init__.py
    ├── input_guard.py       # Validation & sanitization
    └── output_guard.py      # Response filtering & formatting
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login user
- `POST /api/auth/register` - Register new user

### HR Dashboard (Protected)
- `POST /api/hr/add-employee` - Add employee
- `GET /api/hr/employees` - List all employees
- `GET /api/hr/stats` - Dashboard statistics
- `POST /api/hr/attendance` - Mark attendance
- `GET /api/hr/attendance?employeeId=...` - View attendance
- `POST /api/hr/leave/set-balance` - Set yearly leave balance
- `GET /api/hr/leave/details?employeeId=...` - Leave details
- `POST /api/hr/salary/set` - Set salary components
- `GET /api/hr/salary/details?employeeId=...` - Salary details
- `POST /api/hr/notes` - Add admin note
- `GET /api/hr/notes` - List notes
- `DELETE /api/hr/notes/<note_id>` - Delete note
- `POST /api/hr/documents` - Upload document
- `GET /api/hr/documents` - List documents
- `DELETE /api/hr/documents/<doc_id>` - Delete document

### Employee Access (Protected)
- `POST /api/employee/chat` - Chat with Gemini chatbot 🤖
- `GET /api/employee/salary` - View own salary
- `GET /api/employee/leave-balance` - View own leave balance
- `GET /api/employee/attendance` - View own attendance
- `GET /api/employee/policies` - View company policies

## Database Models

1. **User**: Authentication & roles (HR/Employee)
2. **Attendance**: Daily attendance tracking
3. **Leave**: Leave balance management
4. **Salary**: Salary components (basic, bonus, deductions)
5. **Note**: HR admin notes (sensitive data)
6. **Document**: Policy documents for chatbot

## Gemini AI Integration

The chatbot uses **rule-based NLP tool selection**:
- Query → Gemini API decides tool type → Backend executes → Returns formatted response
- Tools: SALARY, LEAVE, ATTENDANCE, MARK_ATTENDANCE, POLICIES, GENERAL

## Security Features

- **Input Validation**: Sanitize all user inputs
- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Secure authentication
- **Role-Based Access**: HR vs Employee endpoints
- **Output Filtering**: Remove sensitive data from responses
- **Prompt Injection Detection**: Guard against Gemini prompt attacks (future enhancement)

## Testing

Switch frontend from Node.js to Python backend:
```javascript
// In frontend/src/services/api.js
const API_URL = "http://localhost:5050/api";
```

Then run frontend:
```bash
cd frontend
npm run dev
```

## Differences from Node.js Backend

| Feature | Node.js | Python |
|---------|---------|--------|
| Framework | Express | Flask |
| ORM | Mongoose | PyMongo |
| Database | MongoDB Atlas | Same MongoDB |
| Port | 5050 | 5050 |
| Routes | Express Router | Flask Blueprints |
| Response Format | Identical JSON structure |
| Gemini Integration | Identical tool selection logic |

Both backends are **100% feature-equivalent** and can be used interchangeably!
