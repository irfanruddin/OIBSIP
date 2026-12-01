const USERS_STORAGE_KEY = "oasisUsers";
const SESSION_STORAGE_KEY = "loggedInUser";
const PASSWORD_HASH_ALGORITHM = "PBKDF2-SHA-256";
const PASSWORD_HASH_ITERATIONS = 600000;

function setMessage(element, text, type) {
  element.textContent = text;
  element.style.color =
    type === "success" ? "#15803d" : type === "info" ? "#475569" : "#b91c1c";
}

function bytesToHex(bytes) {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function hexToBytes(value) {
  if (typeof value !== "string" || !/^(?:[0-9a-f]{2})+$/i.test(value)) {
    throw new Error("Stored account data contains an invalid salt.");
  }

  return new Uint8Array(value.match(/.{2}/g).map((byte) => parseInt(byte, 16)));
}

async function hashPassword(password, salt, iterations) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const hash = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: salt,
      iterations: iterations,
      hash: "SHA-256",
    },
    key,
    256,
  );

  return bytesToHex(new Uint8Array(hash));
}

function getStoredUsers() {
  const storedUsers = localStorage.getItem(USERS_STORAGE_KEY);

  if (storedUsers === null) {
    return [];
  }

  const users = JSON.parse(storedUsers);
  const isValidUser = function (user) {
    return (
      user &&
      typeof user.fullName === "string" &&
      typeof user.email === "string" &&
      typeof user.passwordHash === "string" &&
      typeof user.salt === "string" &&
      (user.hashAlgorithm === undefined ||
        user.hashAlgorithm === PASSWORD_HASH_ALGORITHM) &&
      (user.hashAlgorithm === undefined ||
        (Number.isInteger(user.iterations) &&
          user.iterations >= 100000 &&
          user.iterations <= 1000000))
    );
  };

  if (!Array.isArray(users) || users.some((user) => !isValidUser(user))) {
    throw new Error("Saved account data is invalid.");
  }

  return users;
}

async function verifyUserPassword(user, password) {
  const salt = hexToBytes(user.salt);

  if (user.hashAlgorithm === PASSWORD_HASH_ALGORITHM) {
    const hash = await hashPassword(password, salt, user.iterations);
    return hash === user.passwordHash;
  }

  const legacyPassword = new TextEncoder().encode(user.salt + password);
  const legacyHash = await crypto.subtle.digest("SHA-256", legacyPassword);
  return bytesToHex(new Uint8Array(legacyHash)) === user.passwordHash;
}

function createPasswordRecord(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));

  return hashPassword(password, salt, PASSWORD_HASH_ITERATIONS).then(
    (passwordHash) => ({
      passwordHash: passwordHash,
      salt: bytesToHex(salt),
      hashAlgorithm: PASSWORD_HASH_ALGORITHM,
      iterations: PASSWORD_HASH_ITERATIONS,
    }),
  );
}

function readSession(storage) {
  const storedSession = storage.getItem(SESSION_STORAGE_KEY);

  if (!storedSession) {
    return null;
  }

  try {
    const user = JSON.parse(storedSession);

    if (
      !user ||
      typeof user.fullName !== "string" ||
      typeof user.email !== "string"
    ) {
      throw new Error("Saved login session is invalid.");
    }

    return user;
  } catch (error) {
    console.error("Could not read the saved login session.", error);
    storage.removeItem(SESSION_STORAGE_KEY);
    return null;
  }
}

// Each page only binds controls that are present on that page.
document.querySelectorAll(".togglePassword").forEach(function (button) {
  button.addEventListener("click", function () {
    const input = button.previousElementSibling;

    if (!input || input.tagName !== "INPUT") {
      return;
    }

    const isVisible = input.type === "password";
    input.type = isVisible ? "text" : "password";
    button.textContent = isVisible ? "Hide" : "Show";
    button.setAttribute(
      "aria-label",
      isVisible ? "Hide password" : "Show password",
    );
    button.setAttribute("aria-pressed", String(isVisible));
  });
});

const registerForm = document.getElementById("registerForm");

if (registerForm) {
  const registerButton = document.getElementById("registerBtn");
  const registerMessage = document.getElementById("registerMessage");

  registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const email = document
      .getElementById("registerEmail")
      .value.trim()
      .toLowerCase();
    const password = document.getElementById("registerPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (!fullName || !email || !password || !confirmPassword) {
      setMessage(registerMessage, "Please fill in all fields.", "error");
      return;
    }

    if (password.length < 8) {
      setMessage(
        registerMessage,
        "Password must contain at least 8 characters.",
        "error",
      );
      return;
    }

    if (!/[0-9]/.test(password)) {
      setMessage(
        registerMessage,
        "Password must contain at least one number.",
        "error",
      );
      return;
    }

    if (password !== confirmPassword) {
      setMessage(registerMessage, "Passwords do not match.", "error");
      return;
    }

    registerButton.disabled = true;

    try {
      const users = getStoredUsers();
      const existingUser = users.find((user) => user.email === email);

      if (existingUser) {
        setMessage(
          registerMessage,
          "An account with this email already exists.",
          "error",
        );
        return;
      }

      const passwordRecord = await createPasswordRecord(password);
      users.push({
        fullName: fullName,
        email: email,
        ...passwordRecord,
      });
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));

      setMessage(
        registerMessage,
        "Registration successful! You can now log in.",
        "success",
      );
      registerForm.reset();
    } catch (error) {
      console.error("Registration failed.", error);
      setMessage(
        registerMessage,
        "Registration failed. Check that browser storage is available and open this app through Live Server or HTTPS.",
        "error",
      );
    } finally {
      registerButton.disabled = false;
    }
  });
}

const loginForm = document.getElementById("loginForm");

if (loginForm) {
  const loginButton = document.getElementById("loginBtn");
  const loginMessage = document.getElementById("loginMessage");
  const rememberMe = document.getElementById("rememberMe");
  const forgotPasswordButton = document.getElementById("forgotPasswordBtn");

  if (forgotPasswordButton) {
    forgotPasswordButton.addEventListener("click", function () {
      setMessage(
        loginMessage,
        "Password recovery is not available in this browser-only demo.",
        "info",
      );
    });
  }

  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value;

    if (!email || !password) {
      setMessage(loginMessage, "Please enter your email and password.", "error");
      return;
    }

    loginButton.disabled = true;

    try {
      const users = getStoredUsers();
      const existingUser = users.find((user) => user.email === email);

      if (
        !existingUser ||
        !(await verifyUserPassword(existingUser, password))
      ) {
        setMessage(loginMessage, "Invalid email or password.", "error");
        return;
      }

      if (existingUser.hashAlgorithm !== PASSWORD_HASH_ALGORITHM) {
        Object.assign(existingUser, await createPasswordRecord(password));
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
      }

      const session = JSON.stringify({
        fullName: existingUser.fullName,
        email: existingUser.email,
      });

      if (rememberMe.checked) {
        sessionStorage.removeItem(SESSION_STORAGE_KEY);
        localStorage.setItem(SESSION_STORAGE_KEY, session);
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
        sessionStorage.setItem(SESSION_STORAGE_KEY, session);
      }

      window.location.href = "dashboard.html";
    } catch (error) {
      console.error("Login failed.", error);
      setMessage(
        loginMessage,
        "Login failed. Saved account data may be invalid, or browser storage / secure cryptography may be unavailable.",
        "error",
      );
    } finally {
      loginButton.disabled = false;
    }
  });
}

const dashboard = document.querySelector(".dashboard-container");

if (dashboard) {
  let user = null;

  try {
    user = readSession(sessionStorage) || readSession(localStorage);
  } catch (error) {
    console.error("Could not access the saved login session.", error);
  }

  if (!user) {
    window.location.href = "index.html";
  } else {
    document.getElementById("userName").textContent = user.fullName;
    document.getElementById("dashboardName").textContent = user.fullName;
    document.getElementById("dashboardEmail").textContent = user.email;
  }
}

const logoutButton = document.getElementById("logoutBtn");

if (logoutButton) {
  logoutButton.addEventListener("click", function () {
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
      localStorage.removeItem(SESSION_STORAGE_KEY);
      window.location.href = "index.html";
    } catch (error) {
      console.error("Logout could not clear the saved session.", error);
      window.alert(
        "Logout could not clear browser storage. Close this tab and check your browser's storage settings.",
      );
    }
  });
}
