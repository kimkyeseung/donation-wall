'use client'

import { useEffect, useRef, useState, type FC } from 'react'
import Matter, { Engine, Body, Mouse, MouseConstraint } from 'matter-js'
import Stone from './Stone'

// --- Types ---
interface StoneState {
  id: number
  position: { x: number; y: number }
  angle: number
  name: string
  imagePath: string
  width: number
  height: number
}

const STONE_IMAGE_PATHS = [
  '/stone1.png',
  '/stone2.png',
  '/stone3.png',
  '/stone4.png',
  '/stone5.png',
  '/stone6.png',
  '/stone7.png',
  '/stone8.png',
  '/stone9.png',
  '/stone10.png',
]

// --- Main Wall Component ---
const StoneWall: FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const engineRef = useRef<Engine | null>(null)
  const loadedImages = useRef<Record<string, HTMLImageElement>>({})
  // Matter.js의 Body 객체를 별도로 관리하기 위한 ref
  const bodiesRef = useRef<Record<number, Body>>({})

  // React 상태에는 렌더링에 필요한 데이터만 저장
  const [stones, setStones] = useState<StoneState[]>([])
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })

  // 이미지 사전 로딩
  useEffect(() => {
    STONE_IMAGE_PATHS.forEach((path) => {
      const img = new Image()
      img.src = path
      img.onload = () => {
        loadedImages.current[path] = img
      }
    })
  }, [])

  // 컨테이너 크기 감지
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        })
      }
    }
    updateDimensions()
    window.addEventListener('resize', updateDimensions)
    return () => window.removeEventListener('resize', updateDimensions)
  }, [])

  // Matter.js 엔진 및 렌더링 루프 설정
  useEffect(() => {
    if (dimensions.width === 0 || !containerRef.current) return

    const engine = Engine.create()
    engine.gravity.y = 1
    engineRef.current = engine

    const { World, Bodies } = Matter

    const mouse = Mouse.create(containerRef.current)
    const mouseConstraint = MouseConstraint.create(engine, {
      mouse,
      constraint: {
        stiffness: 0.2,
        render: {
          visible: false,
        },
      },
    })

    const wallOptions = { isStatic: true, render: { visible: false } }
    const ground = Bodies.rectangle(
      dimensions.width / 2,
      dimensions.height + 25,
      dimensions.width,
      50,
      wallOptions
    )
    const leftWall = Bodies.rectangle(
      -25,
      dimensions.height / 2,
      50,
      dimensions.height,
      wallOptions
    )
    const rightWall = Bodies.rectangle(
      dimensions.width + 25,
      dimensions.height / 2,
      50,
      dimensions.height,
      wallOptions
    )
    World.add(engine.world, [ground, leftWall, rightWall, mouseConstraint])

    let frameId: number
    const gameLoop = () => {
      if (engineRef.current) {
        Engine.update(engineRef.current, 1000 / 60)
        // 매 프레임마다 물리 엔진의 최신 위치/각도 값으로 React 상태를 업데이트
        setStones((currentStones) =>
          currentStones.map((stone) => {
            const body = bodiesRef.current[stone.id]
            if (!body) return stone
            return {
              ...stone,
              position: { ...body.position }, // 새 객체를 만들어 변화를 감지하도록 함
              angle: body.angle,
            }
          })
        )
      }
      frameId = requestAnimationFrame(gameLoop)
    }
    gameLoop()

    return () => {
      cancelAnimationFrame(frameId)
      if (engineRef.current) {
        World.clear(engineRef.current.world, false)
        Engine.clear(engineRef.current)
      }
      bodiesRef.current = {}
    }
  }, [dimensions])

  const addStone = (name: string) => {
    const engine = engineRef.current
    if (!engine || dimensions.width === 0) return

    const { Bodies, World } = Matter
    const x = Math.random() * (dimensions.width - 100) + 50
    const path =
      STONE_IMAGE_PATHS[Math.floor(Math.random() * STONE_IMAGE_PATHS.length)]
    const image = loadedImages.current[path]
    if (!image) return

    const scale = 0.6
    const width = image.width * scale
    const height = image.height * scale
    const radius = Math.min(width, height) / 2

    const body = Bodies.circle(x, -50, radius, {
      restitution: 0.2,
      friction: 0.8,
      density: 0.05,
    })

    bodiesRef.current[body.id] = body // body는 ref에서 관리
    World.add(engine.world, body)

    // React 상태에는 초기 렌더링 데이터만 추가
    setStones((prev) => [
      ...prev,
      {
        id: body.id,
        position: { ...body.position },
        angle: body.angle,
        name,
        imagePath: path,
        width,
        height,
      },
    ])
  }

  // BroadcastChannel 리스너
  useEffect(() => {
    const channel = new BroadcastChannel('stone-channel')
    channel.onmessage = (event) => {
      if (event.data.action === 'addStone' && event.data.name) {
        addStone(event.data.name)
      }
    }
    return () => channel.close()
  }, [dimensions])

  return (
    <div ref={containerRef} className="w-full h-full relative overflow-hidden">
      {stones.map((stone) => (
        <Stone
          key={stone.id}
          position={stone.position}
          angle={stone.angle}
          name={stone.name}
          imagePath={stone.imagePath}
          width={stone.width}
          height={stone.height}
        />
      ))}
    </div>
  )
}

export default StoneWall
