
const productSelect = document.getElementById("product");
const usernameInput = document.getElementById("username");
const orderButton = document.getElementById("order-button");
const orderStatus = document.getElementById("order-status");

const buyButtons = document.querySelectorAll(".buy-button");

function showStatus(message, type = "success") {
    orderStatus.textContent = message;
    orderStatus.style.color =
        type === "error" ? "#ff7777" : "#7de3ae";
}

buyButtons.forEach((button) => {
    button.addEventListener("click", () => {
        productSelect.value = button.dataset.product;

        document.getElementById("order").scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

        showStatus("Выбран продукт: " + button.dataset.product);
    });
});

orderButton.addEventListener("click", async () => {
    const product = productSelect.value;
    const username = usernameInput.value.trim();

    if (!/^@[a-zA-Z0-9_]{5,32}$/.test(username)) {
        showStatus(
            "Укажи корректный Telegram username, например @username.",
            "error"
        );
        usernameInput.focus();
        return;
    }

    orderButton.disabled = true;
    orderButton.textContent = "Отправляем заявку...";
    showStatus("Пожалуйста, подожди...");

    try {
        const response = await fetch("/api/order", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                product: product,
                username: username
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Не удалось создать заявку");
        }

        showStatus(
            "✓ Заявка №" + data.order_id +
            " успешно создана! Статус: " + data.status
        );

        usernameInput.value = "";

    } catch (error) {
        console.error("Ошибка заявки:", error);

        showStatus(
            "Не удалось отправить заявку. Проверь соединение и попробуй снова.",
            "error"
        );
    } finally {
        orderButton.disabled = false;
        orderButton.innerHTML = 'Отправить заявку <span>↗</span>';
    }
});
