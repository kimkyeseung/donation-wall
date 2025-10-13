"use client";

import { useEffect, useRef, useState, type FC } from "react";
import Matter, { Engine, Render } from "matter-js";

const STONE_IMAGE_PATHS = [
  "/stone1.png",
  "/stone2.png",
  "/stone3.png",
  "/stone4.png",
  "/stone5.png",
  "/stone6.png",
  "/stone7.png",
];

const StoneWall: FC = () => {
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const matterInstance = useRef<{
    engine: Engine | null;
    render: Render | null;
  }>({
    engine: null,
    render: null,
  });
  const loadedImages = useRef<Record<string, HTMLImageElement>>({});

  // 1. 캔버스 크기를 동적으로 관리할 상태 추가
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  // 이미지 사전 로딩 (기존과 동일)
  useEffect(() => {
    let loadedCount = 0;
    STONE_IMAGE_PATHS.forEach((path) => {
      const img = new Image();
      img.src = path;
      img.onload = () => {
        loadedImages.current[path] = img;
        loadedCount++;
        if (loadedCount === STONE_IMAGE_PATHS.length) {
          console.log("모든 이미지 로딩 완료!");
        }
      };
    });
  }, []);

  // 2. 캔버스 div의 크기를 감지하고 window resize에 대응하는 useEffect
  useEffect(() => {
    if (!canvasRef.current) return;

    const updateDimensions = () => {
      if (canvasRef.current) {
        setDimensions({
          width: canvasRef.current.clientWidth,
          height: canvasRef.current.clientHeight,
        });
      }
    };

    updateDimensions(); // 초기 사이즈 설정
    window.addEventListener("resize", updateDimensions); // 리사이즈 이벤트 리스너 등록

    return () => {
      window.removeEventListener("resize", updateDimensions); // 클린업
    };
  }, []);

  // 3. Matter.js 엔진 설정 useEffect (dimensions가 변경될 때마다 실행)
  useEffect(() => {
    // dimensions가 아직 설정되지 않았거나, canvasRef가 없으면 실행하지 않음
    if (dimensions.width === 0 || !canvasRef.current) return;

    const { World, Bodies, Mouse, MouseConstraint, Runner } = Matter;

    const engine = Engine.create();
    const render = Render.create({
      element: canvasRef.current,
      engine: engine,
      options: {
        width: dimensions.width, // 동적 너비 적용
        height: dimensions.height, // 동적 높이 적용
        wireframes: false,
        background: "transparent", // 부모의 배경색을 따르도록 transparent로 변경
      },
    });

    matterInstance.current.engine = engine;
    matterInstance.current.render = render;

    // 4. 화면 크기에 맞는 벽과 바닥 생성
    const wallOptions = { isStatic: true, render: { visible: false } };
    const ground = Bodies.rectangle(
      dimensions.width / 2,
      dimensions.height + 25,
      dimensions.width,
      50,
      wallOptions
    );
    const leftWall = Bodies.rectangle(
      -25,
      dimensions.height / 2,
      50,
      dimensions.height,
      wallOptions
    );
    const rightWall = Bodies.rectangle(
      dimensions.width + 25,
      dimensions.height / 2,
      50,
      dimensions.height,
      wallOptions
    );

    const mouse = Mouse.create(render.canvas);
    const mouseConstraint = MouseConstraint.create(engine, {
      mouse: mouse,
      constraint: { stiffness: 0.2, render: { visible: false } },
    });

    World.add(engine.world, [ground, leftWall, rightWall, mouseConstraint]);
    const runner = Runner.create();
    Runner.run(runner, engine);
    Render.run(render);

    return () => {
      Render.stop(render);
      World.clear(engine.world, false);
      Engine.clear(engine);
      if (render.canvas) {
        render.canvas.remove();
      }
    };
  }, [dimensions]); // dimensions가 변경되면 이 effect를 다시 실행

  const addStone = () => {
    const engine = matterInstance.current.engine;
    if (!engine || dimensions.width === 0) return;

    const { Bodies, World } = Matter;
    // 돌 생성 위치 랜덤
    const x = Math.random() * (dimensions.width - 100) + 50;
    const randomImgPath =
      STONE_IMAGE_PATHS[Math.floor(Math.random() * STONE_IMAGE_PATHS.length)];
    const image = loadedImages.current[randomImgPath];

    if (!image) {
      console.warn("아직 이미지가 로드되지 않았습니다:", randomImgPath);
      return;
    }

    const scale = 0.6;
    const stoneWidth = image.width * scale;
    const stoneHeight = image.height * scale;
    const radiusSize = Math.min(stoneWidth, stoneHeight) / 2;

    const stone = Bodies.circle(x, 50, radiusSize, {
      restitution: 0.1,
      friction: 0.8,
      density: 0.05,
      render: {
        sprite: {
          texture: randomImgPath,
          xScale: scale,
          yScale: scale,
        },
      },
    });
    World.add(engine.world, stone);
  };

  // BroadcastChannel useEffect (기존과 동일)
  useEffect(() => {
    const channel = new BroadcastChannel("stone-channel");
    channel.onmessage = (event) => {
      if (event.data.action === "addStone") {
        addStone();
      }
    };
    return () => {
      channel.close();
    };
  }, [dimensions]); // addStone이 dimensions에 의존하므로, 여기에도 추가해줍니다.

  // 6. 부모의 크기를 100% 채우도록 className 추가
  return <div ref={canvasRef} className="w-full h-full" />;
};

export default StoneWall;
