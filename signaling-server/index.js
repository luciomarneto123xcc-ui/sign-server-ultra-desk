const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 8080;
const wss = new WebSocketServer({ port: PORT });

// Map to store connected clients: ID -> WebSocket
const clients = new Map();

console.log(`UltraDesk Signaling Server running on port ${PORT}`);

wss.on('connection', (ws) => {
    let clientId = null;

    ws.on('message', (data) => {
        try {
            const message = JSON.parse(data);

            // Registration message
            if (message.type === 'register') {
                clientId = message.id;
                clients.set(clientId, ws);
                console.log(`Client registered: ${clientId}`);
                return;
            }

            // Routing message
            const targetId = message.to;
            const targetWs = clients.get(targetId);

            if (targetWs && targetWs.readyState === 1) { // 1 = OPEN
                console.log(`Routing message from ${message.from} to ${targetId} (${message.type})`);
                targetWs.send(JSON.stringify(message));
            } else {
                console.warn(`Target client ${targetId} not found or not connected`);
            }

        } catch (e) {
            console.error('Error parsing message:', e);
        }
    });

    ws.on('close', () => {
        if (clientId) {
            clients.delete(clientId);
            console.log(`Client disconnected: ${clientId}`);
        }
    });

    ws.on('error', (err) => {
        console.error(`WebSocket error for client ${clientId}:`, err);
    });
});
