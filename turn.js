export const config = { runtime: 'edge' };

export default async function handler() {
  // To add TURN: set TURN_URL, TURN_USERNAME, TURN_CREDENTIAL in Vercel env vars.
  const url = process.env.TURN_URL;
  const username = process.env.TURN_USERNAME;
  const credential = process.env.TURN_CREDENTIAL;

  const iceServers = [
    { urls: 'stun:stun.l.google.com:19302' }
  ];

  if (url && username && credential) {
    iceServers.push({ urls: url, username, credential });
  }

  return new Response(JSON.stringify({ iceServers }), {
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store'
    }
  });
}
