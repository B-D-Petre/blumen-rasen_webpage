document.getElementById("greet-btn").addEventListener("click", async () => {
    const name = document.getElementById("name-input").value.trim();
    const messageEl = document.getElementById("greet-message");

    if (!name) {
        messageEl.textContent = "Please enter your name first!";
        return;
    }

    try {
        const response = await fetch("/api/greet", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name }),
        });

        if (!response.ok) {
            messageEl.textContent = "Server error. Please try again.";
            return;
        }

        const data = await response.json();
        messageEl.textContent = data.message;
    } catch (error) {
        messageEl.textContent = "Something went wrong. Please try again.";
    }
});
