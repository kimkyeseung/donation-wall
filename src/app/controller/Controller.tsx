"use client";

import { type FC, useRef, useEffect } from "react";

const Controller: FC = () => {
  // 'stone-channel'이라는 이름의 채널을 생성합니다.
  const channel = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    channel.current = new BroadcastChannel("stone-channel");
    // 컴포넌트 언마운트 시 채널을 닫습니다.
    return () => {
      channel.current?.close();
    };
  }, []);

  const handleDropClick = () => {
    // 채널에 메시지를 보냅니다. 내용은 간단한 문자열이나 객체 모두 가능합니다.
    channel.current?.postMessage({ action: "addStone" });
    console.log("addStone 메시지 발송!");
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>돌 떨어트리기 컨트롤러</h1>
      <button
        onClick={handleDropClick}
        style={{ fontSize: "2rem", padding: "20px" }}
      >
        돌 떨어트리기 🪨
      </button>
    </div>
  );
};

export default Controller;
