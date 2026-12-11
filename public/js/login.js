console.log("login.js loaded");

if (localStorage.getItem("token")) {
  console.log("Token already exists, redirecting...");
  location.href = "/chat.html";
}

const form = document.getElementById("loginForm");
const errorEl = document.getElementById("error");
const btn = document.getElementById("loginBtn");
console.log({ form, errorEl, btn });
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorEl.textContent = "";
  btn.disabled = true;

  try {
    const res = await fetch("http://localhost:5000/api/v1/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.email.value.trim(),
        password: form.password.value,
      }),
    });
    console.log(res);
    const data = await res.json();
    console.log(data);
    if (!res.ok) throw new Error(data.message || "Login failed");

    localStorage.setItem("token", data.accessToken);
    localStorage.setItem("user", JSON.stringify(data.data));
    console.log({
      token: localStorage.getItem("token"),
      user: localStorage.getItem("user"),
    });
    location.href = "/chat.html";
  } catch (err) {
    errorEl.textContent = err.message;
  } finally {
    btn.disabled = false;
  }
});
