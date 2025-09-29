import { useEffect, useState } from "react";

function App() {
  //const [conn, setConn] = useState<WebSocket>();
  const [id, setId] = useState<number>();
  //const [webrtc, setWebrtc] = useState<RTCPeerConnection>();

 useEffect(() => {
  const localId = Math.floor(100000 + Math.random() * 900000);
  setId(localId);

  const webSocket = new WebSocket("ws://localhost:3000");

  webSocket.onopen = () => {
    // Send ping message with id
    const pingMsg = { type: "ping", id: localId };
    webSocket.send(JSON.stringify(pingMsg));
    console.log("Ping sent:", pingMsg);
  };

  //setConn(webSocket);

  return () => {
    webSocket.close();
  };
}, []);

const handleSendFiles = async () => {
  const webSocket = new WebSocket("ws://localhost:3000");
  const rtcPeer = new RTCPeerConnection();
  //setWebrtc(rtcPeer);

  const offer = await rtcPeer.createOffer();
  await rtcPeer.setLocalDescription(offer);

  const req = {
    id,
    type: "offer",
    idDest: 123456,
    data: offer.sdp
  };

  webSocket.onopen = () => {
    webSocket.send(JSON.stringify(req));
  };

  webSocket.onmessage = async (e: MessageEvent) => {
    try {
      const data = JSON.parse(e.data);
      if (!data.success) {
        alert("failed please try again");
        return;
      }
      const answer = data.answer;
      await rtcPeer.setRemoteDescription({
        type: answer.type,
        sdp: answer.sdp,
      });
    } catch (err) {
      console.error("Failed to process WebSocket message:", err);
    }
  };
};

  return (
    <>
      <div>id:{id}</div>
      <button onClick={handleSendFiles}>send files</button>
    </>
  );
}

export default App;
