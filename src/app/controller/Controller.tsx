"use client";

import { type FC, useRef, useEffect, useState } from "react";

const Controller: FC = () => {
  const [name, setName] = useState("");
  const channel = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    // 'stone-channel'이라는 이름의 채널을 생성합니다.
    channel.current = new BroadcastChannel("stone-channel");
    return () => {
      channel.current?.close();
    };
  }, []);

  const handleDropClick = () => {
    if (!name.trim()) return;
    // 채널에 이름과 함께 메시지를 보냅니다.
    channel.current?.postMessage({ action: "addStone", name: name.trim() });
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
      <div className="w-full max-w-sm p-8 space-y-6 bg-white rounded-xl shadow-md">
        <h1 className="text-3xl font-bold text-center text-gray-800">
          돌 떨어트리기 컨트롤러
        </h1>
        <div>
          <label
            htmlFor="name"
            className="block mb-2 text-sm font-medium text-gray-600"
          >
            돌에 새길 이름
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="이름을 입력하세요"
            className="w-full px-4 py-2 text-gray-700 bg-gray-100 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button
          onClick={handleDropClick}
          disabled={!name.trim()}
          className="w-full px-4 py-3 text-lg font-semibold text-white bg-blue-600 rounded-md shadow-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
        >
          돌 떨어트리기 🪨
        </button>
      </div>
    </main>
  );
};

export default Controller;
