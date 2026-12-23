import { useEffect, useRef, useState } from "react";
import Peer, { type DataConnection } from "peerjs";

export default function App() {
  const [myId, setMyId] = useState<string>("ID取得中...");
  const [remoteId, setRemoteId] = useState<string>("");
  const [status, setStatus] = useState<string>("未接続");
  const [message, setMessage] = useState<string>("");
  const [logs, setLogs] = useState<string[]>([]);

  const peerRef = useRef<Peer | null>(null);
  const connRef = useRef<DataConnection | null>(null);

  // 接続確立時の共通処理
  const setupConnection = (conn: DataConnection) => {
    connRef.current = conn;
    setStatus(`接続中（相手: ${conn.peer}）`);

    conn.on("data", (data) => {
      setLogs((prev) => [...prev, `相手: ${String(data)}`]);
    });

    conn.on("close", () => {
      setStatus("切断されました");
      connRef.current = null;
    });
  };

  useEffect(() => {
    const peer = new Peer();
    peerRef.current = peer;

    peer.on("open", (id) => {
      setMyId(id);
    });

    // 相手から接続されたとき
    peer.on("connection", (conn) => {
      setupConnection(conn);
    });

    return () => {
      peer.destroy();
    };
  }, []);

  // 自分から相手へ接続する
  const connectToPeer = () => {
    if (!peerRef.current || !remoteId.trim()) return;
    const conn = peerRef.current.connect(remoteId.trim());
    conn.on("open", () => {
      setupConnection(conn);
    });
  };

  // メッセージを送信する
  const sendMessage = () => {
    if (!connRef.current || !message.trim()) return;
    connRef.current.send(message);
    setLogs((prev) => [...prev, `自分: ${message}`]);
    setMessage("");
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6 text-slate-800">
      <div className="mx-auto max-w-md space-y-4 rounded-xl bg-white p-6 shadow">
        <h1 className="text-xl font-bold text-blue-700">PeerJS チャットテスト</h1>

        <div className="rounded bg-blue-50 p-3 text-sm">
          <p className="font-semibold text-blue-900">あなたのID:</p>
          <p className="mt-1 select-all break-all font-mono text-base font-bold text-blue-700">
            {myId}
          </p>
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-semibold">相手のIDを入力して接続</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={remoteId}
              onChange={(e) => setRemoteId(e.target.value)}
              placeholder="相手のIDを貼り付け"
              className="flex-1 rounded border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              onClick={connectToPeer}
              className="rounded bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"
            >
              接続
            </button>
          </div>
          <p className="text-xs text-slate-500">状態: {status}</p>
        </div>

        <hr />

        <div className="space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="メッセージを入力"
              className="flex-1 rounded border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              onClick={sendMessage}
              className="rounded bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700"
            >
              送信
            </button>
          </div>

          <div className="h-48 overflow-y-auto rounded border border-slate-200 bg-slate-50 p-3 text-sm">
            {logs.length === 0 ? (
              <p className="text-slate-400">ここにメッセージが表示されます</p>
            ) : (
              logs.map((log, index) => (
                <p key={index} className="mb-1">
                  {log}
                </p>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}