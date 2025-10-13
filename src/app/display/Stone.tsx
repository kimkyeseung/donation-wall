'use client'

import Image from 'next/image'
import { type FC, memo } from 'react'

interface StoneProps {
  position: { x: number; y: number }
  angle: number // 각도는 사용하지 않는 것이 좀 더 자연스러움.
  name: string
  imagePath: string
  width: number
  height: number
}

const Stone: FC<StoneProps> = memo(
  ({ position, name, imagePath, width, height }) => {
    return (
      // 1. 위치(translate)만 담당하는 부모 컨테이너
      <div
        className="absolute top-0 left-0"
        style={{
          width: `${width}px`,
          height: `${height}px`,
          transform: `translate(${position.x - width / 2}px, ${
            position.y - height / 2
          }px)`,
        }}
      >
        {/* 2. 회전(rotate)만 담당하는 이미지 컨테이너 */}
        <div
          className="w-full h-full"
          // style={{ transform: `rotate(${angle}rad)` }}
        >
          <Image
            src={imagePath}
            alt="stone"
            width={width}
            height={height}
            className="w-full h-full"
          />
        </div>
        {/* 3. 회전 없이 항상 중앙에 위치하는 이름 컨테이너 */}
        <div className="absolute top-0 left-0 flex items-center justify-center w-full h-full">
          <span
            className="z-10 font-bold text-2xl text-white text-center"
            style={{ textShadow: '1px 1px 3px black' }}
          >
            {name}
          </span>
        </div>
      </div>
    )
  }
)
Stone.displayName = 'Stone'

export default Stone
