# 🛡️ NoSQL Injection & JWT Authentication Lab

This project is an educational lab built from scratch to demonstrate common security vulnerabilities in modern Node.js + MongoDB applications, specifically **NoSQL Injection** and **Mass Assignment**, and how they lead to **Privilege Escalation** and **Authentication Bypass**.

## 🚀 Features
* **Vulnerable Login:** Demonstrates bypassing password checks by injecting MongoDB query operators (like `$gt`, `$ne`).
* **Vulnerable Registration:** Illustrates role injection (mass assignment) to gain `admin` privileges.
* **JWT Authentication:** Shows how successful NoSQL injection leads to the issuance of a valid Administrative JSON Web Token.
* **Secure Implementation:** Includes examples of how to fix these vulnerabilities using type casting and explicit assignments.
* **Dockerized:** Easy setup with Docker and Docker Compose.

## 🛡️ Vulnerabilities & Fixes

### 1. NoSQL Injection (Login Bypass)
**Vulnerable Code (`routes/auth.js`):**
```javascript
// DANGEROUS: Passing raw user input directly to the Mongoose query
const user = await User.findOne(req.body); 
```

**The Attack:** Submit a raw JSON payload with MongoDB operators instead of strings:
```json
{
  "email": { "$gt": "" },
  "password": { "$gt": "" }
}
```
This forces the database to evaluate password > "", which is always true, logging you in as the first user found in the database (often the admin).

**The Fix (Type Casting & Sanitization):**
```javascript
// SECURE: Force inputs to be strings, neutralizing object-based operators like $gt
const email = String(req.body.email);
const password = String(req.body.password);

const user = await User.findOne({ email, password });
```

**💡 Security Recommendation:**
Use a middleware library like `express-mongo-sanitize` to strip operators globally from `req.body`, `req.query`, and `req.params`.

---

### 2. Mass Assignment (Role Injection/Privilege Escalation)
**Vulnerable Code (`routes/auth.js`):**
```javascript
// DANGEROUS: Spreading the entire request body directly into the new document
const newUser = new User({ ...req.body });
await newUser.save();
```

**The Attack:** Add `"role": "admin"` to the registration payload:
```json
{
  "name": "Hacker",
  "email": "hacker@example.com",
  "password": "password",
  "role": "admin"
}
```
This bypasses the intended standard user role and injects the admin property directly into the database.

**The Fix (Explicit Field Selection):**
```javascript
// SECURE: Only extract the fields you explicitly want the user to control
const newUser = new User({
  name: req.body.name,
  email: req.body.email,
  password: req.body.password,
  role: 'user' // Hardcode the default role securely
});
await newUser.save();
```

---

## 🛠️ Setup & Installation

### Option 1: Using Docker (Recommended)
The easiest way to run the lab is using Docker Compose.
```bash
docker compose up -d
```
To seed the database with initial accounts inside the container:
```bash
docker compose exec app node seed.js
```

### 🛠️ Useful Commands
| Task | Command |
| :--- | :--- |
| **Stop Lab** | `docker compose down` |
| **View Logs** | `docker compose logs -f` |
| **Restart App** | `docker compose restart app` |
| **Rebuild & Start** | `docker compose up -d --build` |
| **Seed Database** | `docker compose exec app node seed.js` |

### Option 2: Manual Installation
1. **Install Dependencies:** `pnpm install` (or `npm install`)
2. **Setup Environment:** Create a `.env` file:
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27018/nosql_lab
   JWT_SECRET=your_secret_key
   PORT=5000
   ```
3. **Seed Database:** `node seed.js`
4. **Start Server:** `node server.js`

---

## 🌐 Accessing the Lab
- **Login Page:** http://localhost:5000/login.html
- **Registration Page:** http://localhost:5000/register.html
- **Admin Dashboard:** http://localhost:5000/admin.html (Protected)
- **User Profile:** http://localhost:5000/user.html (Protected)

---

**Disclaimer:** This project is for educational purposes only. Never use these vulnerable patterns in production applications. We highly recommend using established security libraries such as **`express-mongo-sanitize`** to automatically sanitize your input data.
