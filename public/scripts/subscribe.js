let form = document.querySelector("main form");
let action = form.getAttribute("action");
let method = form.getAttribute("method");
let statusBox = form.querySelector("output");

form.addEventListener("submit", (e) => {
    e.preventDefault();

    statusBox.removeAttribute("data-status");
    statusBox.textContent = "Subscribing...";

    let body = {};
    form.querySelectorAll("input[name]").forEach((input) => {
        body[input.name] = input.value;
    });

    fetch(action, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    })
        .then((res) =>
            res.text().then((text) => {
                return { success: res.ok, message: text };
            }),
        )
        .then((res) => {
            if (res.success) statusBox.setAttribute("data-status", "success");
            else statusBox.setAttribute("data-status", "failure");

            statusBox.textContent = res.message;
        })
        .catch(() => {
            statusBox.setAttribute("data-status", "failure");
            statusBox.textContent = `Unknown error`;
        });
});
