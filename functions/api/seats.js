const TOTAL_SEATS = 16;

function defaultSeats() {
    const seats = {};
    for (let i = 1; i <= TOTAL_SEATS; i++) {
        seats[i] = { selected: false, name: "" };
    }
    return seats;
}

/*
// PIN functionality — uncomment to enable per-seat PIN protection
async function hashPin(pin) {
    const data = new TextEncoder().encode(pin);
    const hash = await crypto.subtle.digest("SHA-256", data);
    return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, "0")).join("");
}
*/

async function logChange(env, action, seatNum, name) {
    const log = await env.SEATS.get("history", { type: "json" }) || [];
    log.push({
        action,
        seat: seatNum,
        name: name || "",
        time: new Date().toISOString(),
    });
    // Keep last 200 entries
    if (log.length > 200) log.splice(0, log.length - 200);
    await env.SEATS.put("history", JSON.stringify(log));
}

export async function onRequestGet(context) {
    const { env } = context;
    const url = new URL(context.request.url);

    if (url.searchParams.get("history") !== null) {
        const log = await env.SEATS.get("history", { type: "json" }) || [];
        return Response.json(log);
    }

    const data = await env.SEATS.get("seat_state", { type: "json" });
    return Response.json(data || defaultSeats());
}

export async function onRequestPost(context) {
    const { env, request } = context;
    const body = await request.json();
    const { action, seat_number, name /*, pin */ } = body;

    let seatState = await env.SEATS.get("seat_state", { type: "json" });
    if (!seatState) seatState = defaultSeats();

    const seatNum = String(seat_number);
    if (!seatState[seatNum]) {
        return Response.json({ success: false, error: "Invalid seat" }, { status: 400 });
    }

    if (action === "reserve") {
        /*
        // PIN check — uncomment to enable
        if (!pin || pin.length !== 4 || !/^\d{4}$/.test(pin)) {
            return Response.json({ success: false, error: "PIN must be exactly 4 digits" }, { status: 400 });
        }
        const pinHash = await hashPin(pin);
        */
        seatState[seatNum] = { selected: true, name: (name || "").trim() };
        await logChange(env, "reserve", seatNum, name);
    } else if (action === "release") {
        /*
        // PIN check — uncomment to enable
        if (!pin) {
            return Response.json({ success: false, error: "PIN required" }, { status: 400 });
        }
        const pinHash = await hashPin(pin);
        if (pinHash !== seatState[seatNum].pin) {
            return Response.json({ success: false, error: "Wrong PIN" }, { status: 403 });
        }
        */
        const prevName = seatState[seatNum].name;
        seatState[seatNum] = { selected: false, name: "" };
        await logChange(env, "release", seatNum, prevName);
    } else {
        return Response.json({ success: false, error: "Invalid action" }, { status: 400 });
    }

    await env.SEATS.put("seat_state", JSON.stringify(seatState));
    return Response.json({ success: true });
}
