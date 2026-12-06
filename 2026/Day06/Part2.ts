import "../../utils/index.ts"
import type { Point } from "../../utils/types.ts"

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))

const map = input
    .splitLb()
    .map(x => {
        const [start, connectsStr] = x.split('-')
        return {
            start: Number(start),
            connects: connectsStr.ints()
        }
    })
    .reduce((acc, state) => {
        const lines = state.connects.flatMap(c => [[c, state.start], [state.start, c]])
        for (const line of lines) {
            const current = acc.get(line[0]) ?? new Set([])
            current.add(line[1])
            acc.set(line[0], current)
        }
        return acc
    }, new Map<number, Set<number>>())

const anchors = new Map<number, Point>([
    [1, { x: 47, y: 30 }],
    [2, { x: 29, y: 59 }],
    [3, { x: 56, y: 35 }],
])

const search = (id: number) => {
    const step = (reached: number[], distances: Map<number, number>): Map<number, number> => {
        if (!reached.length) return distances
        const depth = distances.get(reached[0])! + 1
        const next = [...new Set(reached.flatMap(x => [...map.get(x)!]))].filter(x => !distances.has(x))
        return step(next, new Map([...distances, ...next.map(x => [x, depth] as [number, number])]))
    }
    return step([id], new Map([[id, 0]]))
}

const edgeLength = Math.sqrt(map.size)
const corners = [...map.keys()].filter(x => map.get(x)!.size === 2)
const distanceMapA = search(corners[0])
const distanceMapB = search(corners.find(x => distanceMapA.get(x) === edgeLength - 1)!)

const toLocal = (id: number): Point => {
    const a = distanceMapA.get(id)!
    const y = (a + distanceMapB.get(id)! - (edgeLength - 1)) / 2
    return { x: a - y, y }
}

const orientations: ((p: Point) => Point)[] = [
    ({ x, y }) => ({ x, y }),
    ({ x, y }) => ({ x: -y, y: x }),
    ({ x, y }) => ({ x: -x, y: -y }),
    ({ x, y }) => ({ x: y, y: -x }),
    ({ x, y }) => ({ x: -x, y }),
    ({ x, y }) => ({ x: y, y: x }),
    ({ x, y }) => ({ x, y: -y }),
    ({ x, y }) => ({ x: -y, y: -x }),
]

const toReal = (orient: (p: Point) => Point) => {
    const [anchorId, anchor] = [...anchors][0]
    const origin = orient(toLocal(anchorId))
    return (id: number): Point => {
        const p = orient(toLocal(id))
        return { x: p.x - origin.x + anchor.x, y: p.y - origin.y + anchor.y }
    }
}

const place = orientations
    .map(toReal)
    .find(candidate => [...anchors].every(([id, real]) => {
        const p = candidate(id)
        return p.x === real.x && p.y === real.y
    }))!

const { x, y } = place(2026)
console.log(`${x},${y}`)
