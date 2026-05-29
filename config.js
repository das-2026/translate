// Lingo Call – runtime config
// Edit this file to point at your own PeerJS broker or TURN server.
// Defaults use the free public PeerJS broker + Google STUN (fine for demos).
window.LINGO_CONFIG = {
  // peer: { host: 'your-broker.example.com', port: 443, path: '/', secure: true },
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' }
  ]
};
