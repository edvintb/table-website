// Random table quotes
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

document.addEventListener('DOMContentLoaded', function() {
    const quote = tableQuotes[Math.floor(Math.random() * tableQuotes.length)];
    document.getElementById('quoteText').textContent = '"' + quote.text + '"';
    document.getElementById('quoteAuthor').textContent = '— ' + quote.author;

    const seats = document.querySelectorAll('.seat');
    const nameField = document.getElementById('nameField');

    seats.forEach(seat => {
        seat.addEventListener('click', function() {
            const seatNumber = this.getAttribute('data-seat');
            const isSelected = this.classList.contains('selected');

            if (isSelected) {
                // If seat is already selected, release it
                releaseSeat(seatNumber, this);
            } else {
                // If seat is not selected, reserve it with current name
                const name = nameField.value.trim();
                if (!name) {
                    alert('We need to know who you are before you pick a seat.');
                    nameField.focus();
                    return;
                }
                reserveSeat(seatNumber, name, this);
            }
        });
    });

    function reserveSeat(seatNumber, name, seatElement) {
        fetch('/reserve_seat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                seat_number: seatNumber,
                name: name
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                seatElement.classList.add('selected');
                // Add name display if name exists
                if (name) {
                    const wrapper = seatElement.parentElement;
                    const nameDiv = document.createElement('div');
                    nameDiv.className = 'seat-name';
                    nameDiv.textContent = name;
                    wrapper.appendChild(nameDiv);
                }
            }
        })
        .catch(error => {
            console.error('Error:', error);
        });
    }

    function releaseSeat(seatNumber, seatElement) {
        fetch('/release_seat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                seat_number: seatNumber
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                seatElement.classList.remove('selected');
                // Remove name display
                const wrapper = seatElement.parentElement;
                const nameDiv = wrapper.querySelector('.seat-name');
                if (nameDiv) {
                    nameDiv.remove();
                }
            }
        })
        .catch(error => {
            console.error('Error:', error);
        });
    }
});
