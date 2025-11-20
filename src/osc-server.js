// Install dependencies first:
// npm install ws

const dgram = require('dgram');
const WebSocket = require('ws');

// UDP server setup
const UDP_PORT = 9999;
const udpServer = dgram.createSocket('udp4');

udpServer.on('error', (err) => {
  console.log(`UDP server error:\n${err.stack}`);
  udpServer.close();
});

udpServer.on('message', (msg, rinfo) => {
  // console.log(`UDP message from ${rinfo.address}:${rinfo.port} - ${msg}`);

  // Broadcast the message to all connected WebSocket clients
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(msg);
    }
  });
});

udpServer.on('listening', () => {
  const address = udpServer.address();
  console.log(`UDP server listening on ${address.address}:${address.port}`);
});

udpServer.bind(UDP_PORT);

// WebSocket server setup
const WS_PORT = 9998; // You can change this to any port
const wss = new WebSocket.Server({ port: WS_PORT });

wss.on('connection', (ws) => {
  console.log('WebSocket client connected');

  ws.on('message', (message) => {
    console.log(`Received from WebSocket client: ${message}`);
  });

  ws.on('close', () => {
    console.log('WebSocket client disconnected');
  });
});

console.log(`WebSocket server listening on ws://localhost:${WS_PORT}`);
