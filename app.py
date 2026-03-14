from flask import Flask, render_template, request, jsonify
import json
import os

app = Flask(__name__)

# Constants
TOTAL_SEATS = 16
SEATS_FILE = 'seats.json'

def load_seat_state():
    """Load seat selection state from JSON file"""
    if os.path.exists(SEATS_FILE):
        with open(SEATS_FILE, 'r') as f:
            return json.load(f)
    else:
        # Initialize all seats as unselected with no names
        seat_state = {str(i): {"selected": False, "name": ""} for i in range(1, TOTAL_SEATS + 1)}
        save_seat_state(seat_state)
        return seat_state

def save_seat_state(seat_state):
    """Save seat selection state to JSON file"""
    with open(SEATS_FILE, 'w') as f:
        json.dump(seat_state, f, indent=4)

@app.route('/')
def index():
    seat_state = load_seat_state()
    return render_template('index.html', total_seats=TOTAL_SEATS, seat_state=seat_state)

@app.route('/reserve_seat', methods=['POST'])
def reserve_seat():
    """Reserve a seat with a name"""
    data = request.get_json()
    seat_number = str(data.get('seat_number'))
    name = data.get('name', '').strip()

    seat_state = load_seat_state()
    seat_state[seat_number] = {"selected": True, "name": name}
    save_seat_state(seat_state)

    return jsonify({'success': True, 'selected': True, 'name': name})

@app.route('/release_seat', methods=['POST'])
def release_seat():
    """Release a seat (deselect it)"""
    data = request.get_json()
    seat_number = str(data.get('seat_number'))

    seat_state = load_seat_state()
    seat_state[seat_number] = {"selected": False, "name": ""}
    save_seat_state(seat_state)

    return jsonify({'success': True, 'selected': False, 'name': ''})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8080, debug=True)
