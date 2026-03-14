const TOTAL_SEATS = 16;

const tableQuotes = [
    { text: "A good meal ought to begin with hunger.", author: "French Proverb" },
    { text: "Eat when the meal is ready; speak when the time is ripe.", author: "Ethiopian Proverb" },
    { text: "A meal without wine is like a day without sunshine.", author: "Italian Proverb" },
    { text: "There is no such thing as bad food when you are really hungry.", author: "Japanese Proverb" },
    { text: "Laughter is brightest in the place where the food is.", author: "Irish Proverb" },
    { text: "If you want dinner, don't insult the cook.", author: "Chinese Proverb" },
    { text: "Whoever eats a pancake never counts the holes in it.", author: "Indian Proverb" },
    { text: "The belly rules the mind.", author: "Spanish Proverb" },
    { text: "A shared meal is a blessed meal.", author: "Turkish Proverb" },
    { text: "When the table is full, the talk is good.", author: "German Proverb" },
    { text: "A good table brings friends together.", author: "Greek Proverb" },
    { text: "The stomach is not a bag to be stuffed but a lamp to be lit.", author: "Persian Proverb" },
    { text: "Let the food silence the mouth.", author: "Swedish Proverb" },
    { text: "You learn a lot about someone when you share a meal together.", author: "Anthony Bourdain" },
    { text: "If more of us valued food and cheer and song above hoarded gold, it would be a merrier world.", author: "J.R.R. Tolkien" },
    { text: "One cannot think well, love well, sleep well, if one has not dined well.", author: "Virginia Woolf" },
    { text: "People who love to eat are always the best people.", author: "Julia Child" },
    { text: "All great change in America begins at the dinner table.", author: "Ronald Reagan" },
    { text: "New conversations and connections can only happen around a dining table, not a conference table.", author: "Antony Blinken" },
];

function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
}

function buildTable() {
    const leftCount = (TOTAL_SEATS - 2) / 2;
    const leftStart = 2;
    const rightStart = leftStart + leftCount;

    function seatHTML(num) {
        return `<div class="seat-wrapper" data-wrapper="${num}">
            <div class="seat" data-seat="${num}"></div>
        </div>`;
    }

    let leftSeats = "";
    for (let i = leftStart; i < leftStart + leftCount; i++) leftSeats += seatHTML(i);

    let rightSeats = "";
    for (let i = rightStart; i < TOTAL_SEATS; i++) rightSeats += seatHTML(i);

    document.getElementById("tableLayout").innerHTML = `
        <div class="top-seat">${seatHTML(1)}</div>
        <div class="middle-section">
            <div class="side-seats left-seats">${leftSeats}</div>
            <div class="table-rectangle"></div>
            <div class="side-seats right-seats">${rightSeats}</div>
        </div>
        <div class="bottom-seat">${seatHTML(TOTAL_SEATS)}</div>
    `;

    attachSeatListeners();
}

function updateSeat(seatNum, selected, name) {
    const seatEl = document.querySelector(`.seat[data-seat="${seatNum}"]`);
    const wrapper = seatEl.parentElement;
    if (!seatEl) return;

    if (selected) {
        seatEl.classList.add("selected");
    } else {
        seatEl.classList.remove("selected");
    }

    const existing = wrapper.querySelector(".seat-name");
    if (selected && name) {
        if (existing) {
            existing.textContent = name;
        } else {
            const nameDiv = document.createElement("div");
            nameDiv.className = "seat-name";
            nameDiv.textContent = name;
            wrapper.appendChild(nameDiv);
        }
    } else if (existing) {
        existing.remove();
    }
}

function applySeatState(seatState) {
    for (let i = 1; i <= TOTAL_SEATS; i++) {
        const state = seatState[i] || { selected: false, name: "" };
        updateSeat(i, state.selected, state.name);
    }
}

function attachSeatListeners() {
    const nameField = document.getElementById("nameField");
    document.querySelectorAll(".seat").forEach(seat => {
        seat.addEventListener("click", function () {
            const seatNumber = this.getAttribute("data-seat");
            const isSelected = this.classList.contains("selected");

            if (isSelected) {
                /*
                // PIN check — uncomment to enable
                const pin = prompt("Enter your 4-digit PIN to release this seat:");
                if (!pin) return;
                */
                updateSeat(seatNumber, false, "");
                fetch("/api/seats", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ action: "release", seat_number: seatNumber /*, pin: pin */ })
                }).catch(err => console.error("Error:", err));
            } else {
                const name = nameField.value.trim();
                if (!name) {
                    alert("We need to know who you are before you pick a seat.");
                    nameField.focus();
                    return;
                }
                /*
                // PIN setup — uncomment to enable
                const pin = prompt("Choose a 4-digit PIN to protect your seat:");
                if (!pin) return;
                if (!/^\d{4}$/.test(pin)) {
                    alert("PIN must be exactly 4 digits.");
                    return;
                }
                */
                updateSeat(seatNumber, true, name);
                fetch("/api/seats", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ action: "reserve", seat_number: seatNumber, name: name /*, pin: pin */ })
                }).catch(err => console.error("Error:", err));
            }
        });
    });
}

function loadSeats() {
    fetch("/api/seats")
        .then(r => r.json())
        .then(seatState => applySeatState(seatState))
        .catch(err => console.error("Error loading seats:", err));
}

document.addEventListener("DOMContentLoaded", function () {
    const quote = tableQuotes[Math.floor(Math.random() * tableQuotes.length)];
    document.getElementById("quoteText").textContent = '"' + quote.text + '"';
    document.getElementById("quoteAuthor").textContent = "— " + quote.author;

    buildTable();
    loadSeats();
});
