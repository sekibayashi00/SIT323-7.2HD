// Contact Form Validation Script
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contactForm");
  if (!form) return; // safety if the form isn't on this page

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    // clear old messages
    document.getElementById("nameMsg").textContent = "";
    document.getElementById("emailMsg").textContent = "";
    document.getElementById("messageMsg").textContent = "";

    let valid = true;

    const name = document.getElementById("name").value.trim();
    if (name === "") { document.getElementById("nameMsg").textContent = "Name is required"; valid = false; }

    const email = document.getElementById("email").value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailPattern.test(email)) { document.getElementById("emailMsg").textContent = "Invalid email"; valid = false; }

    const message = document.getElementById("message").value.trim();
    if (message === "") { document.getElementById("messageMsg").textContent = "Message is required"; valid = false; 

    } 

    if (valid) {
      alert("Your query has been sent and our team will get back to you shortly!");
      form.reset();
    }
  });
});
