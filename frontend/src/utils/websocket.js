const reconnectDelays = [1, 2, 5, 10, 15, 30];

export default class ConnectionManager {
    #messageListeners = {};
    #eventListeners = {};
    #errorListeners = [];
    
    #reconnectAttempt = 0;

    #socket;
    #reconnectTimer;
    
    constructor() {
        this.status = "not_connected";

        this.#connect();

        setInterval(() => {
            if (this.status === "connected") this.send({"msg": "ping"});
        }, 10_000);
    }
    #connect() {
        this.#socket = new WebSocket("/ws");
        this.#socket.addEventListener("open", (event) => {
            if (this.status === "not_connected") this.#fireEvent({event: "connected"});
            else if (this.status === "disconnected") this.#fireEvent({event: "reconnected"});

            this.#reconnectAttempt = 0;
            this.status = "connected";
        });

        this.#socket.addEventListener("error", (event) => {
            this.#errorListeners.forEach(listener => { listener(event); });
        });
        this.#socket.addEventListener("message", (event) => {
            const data = JSON.parse(event.data);
            if (this.#messageListeners.hasOwnProperty(data.msg)) this.#messageListeners[data.msg].forEach(listener => { listener(data); });
        });
        this.#socket.addEventListener("close", (event) => {
            if (this.status === "connected") this.#fireEvent({event: "disconnected"});
            this.status = "disconnected";
            this.#reconnect();
        });
    }
    #reconnect() {
        if (this.#reconnectTimer) return;
        const delay = reconnectDelays[Math.min(this.#reconnectAttempt, reconnectDelays.length-1)] * 1000;
        this.#reconnectAttempt++;
        this.#reconnectTimer = setTimeout(() => {
            this.#reconnectTimer = null;
            this.#connect();
        }, delay);
    }
    addErrorListener(func) {
        this.#errorListeners.push(func);
    }
    addMessageListener(message, func) {
        if (!this.#messageListeners.hasOwnProperty(message)) this.#messageListeners[message] = [];
        if (typeof message === "string") this.#messageListeners[message].push(func);
        else if (Array.isArray(message)) message.forEach(m => this.addMessageListener(m, func));
    }
    send(data) {
        this.#socket.send(JSON.stringify(data));
    }
    #fireEvent(event) {
        if (this.#eventListeners.hasOwnProperty(event.event)) this.#eventListeners[event.event].forEach(listener => { listener(event); });
    }
    addEventListener(event, func) {
        if (!this.#eventListeners.hasOwnProperty(event)) this.#eventListeners[event] = [];
        this.#eventListeners[event].push(func);
    }
}
