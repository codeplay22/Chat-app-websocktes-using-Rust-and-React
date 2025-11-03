import { useState, useEffect, useRef } from "react";
import "./App.css";

type BroadCastMsg = {
  client_num: number;
  text: string;
};
function App() {
  const [messages, setMessages] = useState<
    { id: string; text: string; clientNum?: number }[]
  >([]);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  const [clientNum, setClientNum] = useState<number | undefined>(undefined);
  // const myId = useRef(crypto.randomUUID()).current;
  useEffect(() => {
    const ws = new WebSocket("ws://localhost:3012");
    console.log("inside use");

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data) as BroadCastMsg;

      if (data.text === "__WELCOME__") {
        setClientNum(data.client_num);
        return;
      }
      console.log("data is " + data);

      console.log("data.text is" + data.text);
      console.log("data.client_num is" + data.client_num);

      setMessages((m) => [
        ...m,
        {
          id: crypto.randomUUID(),
          text: data.text,
          clientNum: data.client_num,
        },
      ]);
    };

    wsRef.current = ws;

    ws.onopen = () => {
      // ws.send(JSON.stringify(messages));
    };

    return () => {
      ws.close();
    };
    // };
  }, []);

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      {/* Header */}
      <div className="bg-gray-800 text-white py-4 px-6 shadow-lg">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold">Chat Application</h1>
          <div className="bg-purple-600 px-4 py-2 rounded-lg">
            Client #{clientNum}
          </div>
        </div>
      </div>

      {/* Main Chat Container */}
      <div className="flex-1 flex flex-col max-w-4xl w-full mx-auto p-6">
        {/* Messages Area */}
        <div className="flex-1 bg-gray-800 rounded-lg shadow-xl p-6 mb-6 overflow-y-auto">
          <div className="flex flex-col space-y-3">
            {messages.map((message) => {
              const mine = message.clientNum === clientNum;

              return (
                <div
                  key={message.id}
                  className={`flex ${mine ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg shadow ${
                      mine
                        ? "bg-gradient-to-r from-purple-600 to-blue-500 text-white"
                        : "bg-gray-700 text-white"
                    }`}
                  >
                    <div className="text-xs opacity-75 mb-1">
                      {mine ? "You" : `Client #${message.clientNum}`}
                    </div>
                    <div className="break-words">{message.text}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Input Area */}
        <div className="bg-gray-800 rounded-lg shadow-xl p-4">
          <div className="flex gap-3">
            <textarea
              className="flex-1 bg-gray-700 text-white border border-gray-600 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent resize-none"
              name="type-message"
              id="message"
              ref={inputRef}
              placeholder="Type your message..."
              rows={2}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  const message = inputRef.current?.value;
                  if (!message) {
                    return;
                  }

                  setMessages((m) => [
                    ...m,
                    {
                      id: crypto.randomUUID(),
                      text: message,
                      clientNum: clientNum,
                    },
                  ]);
                  if (wsRef.current) {
                    wsRef.current.send(
                      JSON.stringify({ text: message, senderId: clientNum })
                    );
                  }
                  if (inputRef.current != null) {
                    inputRef.current.value = "";
                  }
                }
              }}
            />
            <button
              className="bg-gradient-to-r from-purple-600 to-blue-500 hover:from-purple-700 hover:to-blue-600 text-white font-semibold rounded-lg px-8 py-3 transition-all duration-200 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-purple-600 focus:ring-offset-2 focus:ring-offset-gray-800"
              onClick={() => {
                const message = inputRef.current?.value;
                if (!message) {
                  return;
                }

                setMessages((m) => [
                  ...m,
                  {
                    id: crypto.randomUUID(),
                    text: message,
                    clientNum: clientNum,
                  },
                ]);
                if (wsRef.current) {
                  wsRef.current.send(
                    JSON.stringify({ text: message, senderId: clientNum })
                  );
                }
                if (inputRef.current != null) {
                  inputRef.current.value = "";
                }
              }}
            >
              SEND
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
