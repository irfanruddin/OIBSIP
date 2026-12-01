# Login Authentication System

A simple and responsive browser-only login demo developed as part of **Level 2 – Task 4** of the Oasis Infobyte Web Development and Designing Internship.

The application demonstrates registration, login, a client-side dashboard check, and logout using JavaScript and browser storage. It is an educational example, not production authentication.

Live: https://irfanruddin.github.io/OIBSIP/LoginAuth/

## 🚀 Features

### 1. User Registration

- Register using full name, email address, and password.
- Validate all required fields.
- Validate email format.
- Enforce a minimum password length of 8 characters.
- Require at least one numeric character in the password.
- Confirm password matching.
- Prevent duplicate email registrations.

### 2. User Login

- Authenticate users using registered email and password.
- Verify passwords using salted PBKDF2-SHA-256 hashes.
- Upgrade existing SHA-256 demo accounts to PBKDF2 after a successful login.
- Display a generic error message for incorrect credentials.
- Redirect users to the dashboard after successful login.

### 3. Client-side Dashboard Check

- Check for a locally stored login session before displaying dashboard details.
- Redirect users without a valid local session to the login page.
- Display the logged-in user's information.

### 4. Logout

- Clear the active login session.
- Redirect users to the login page after logout.

### 5. Additional Features

- Show/hide password functionality.
- Responsive user interface.
- Form validation and user-friendly error messages.

## 🛠️ Technologies Used

- **HTML5** – Structure of the application.
- **CSS3** – Styling and responsive design.
- **JavaScript** – Form validation and authentication logic.
- **LocalStorage** – Store registered user information.
- **LocalStorage / SessionStorage** – Store user data and optionally persist the demo login.
- **Web Crypto API (PBKDF2-SHA-256)** – Derive salted password hashes in the browser.

## 📁 Project Structure

```text
WebDev-L2-LoginAuth/
│
├── index.html          # Login page
├── register.html       # User registration page
├── dashboard.html      # Protected dashboard
├── style.css           # Application styling
├── script.js           # Authentication and validation logic
└── README.md            # Project documentation
```

## ⚙️ How to Run the Project

1. Clone the repository:

   ```bash
   git clone https://github.com/irfanruddin/OIBSIP.git
   ```

2. Open the cloned project folder.

3. Navigate to:

   ```text
   WebDev-L2-LoginAuth/
   ```

4. Open the folder in Visual Studio Code.

5. Install the **Live Server** extension if it is not already installed.

6. Right-click `index.html` and select **Open with Live Server**.

7. Register a new account and test the login functionality.

> **Note:** Run the project through Live Server or HTTPS because the Web Crypto API requires a secure context.

## 🔐 Security Limitations

This project is a browser-only learning demo. It does not provide real authentication or protect private data: users can inspect or change browser storage and bypass the dashboard check. “Remember Me” stores the demo session in LocalStorage. Password recovery is unavailable because securely verifying account ownership requires a trusted backend.

New passwords use PBKDF2-SHA-256 with a random salt and 600,000 iterations. Existing accounts created with the earlier salted SHA-256 implementation are upgraded after their next successful login. This improves password-hash resistance in the demo but does not make browser-stored credentials secure against a determined attacker.

For production, implement authentication on a trusted backend, use a modern password-hashing algorithm such as Argon2id or bcrypt, and use server-managed sessions with appropriate security controls. Do not use this project to store or protect real accounts or sensitive data.

## 🎯 Learning Outcomes

Through this project, I gained practical experience in:

- Creating registration and login interfaces.
- Implementing client-side form validation.
- Understanding password hashing and salting.
- Working with LocalStorage and SessionStorage.
- Managing login sessions.
- Implementing protected pages and logout functionality.
- Developing responsive web interfaces using HTML, CSS, and JavaScript.

## 👨‍💻 Internship Details

- **Organization:** Oasis Infobyte
- **Internship:** Web Development and Designing Internship
- **Level:** Level 2 – Intermediate
- **Task:** Task 4 – Login Authentication System

## 📌 Author

**Irfan Ruddin**

- GitHub: [@irfanruddin](https://github.com/irfanruddin)

---

⭐ If you find this project useful, feel free to explore the repository!
