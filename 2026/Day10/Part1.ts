import { Grid2D } from "../../utils/grid2d.ts";
import "../../utils/index.ts"

type Point = [number, number]
const key = ([x, y]: Point) => `${x},${y}`

const distancesFrom = (grid: Grid2D<string>, start: Point) => {
    const expand = (frontier: Point[], dist: number, seen: Map<string, number>): Map<string, number> => {
        if (frontier.length === 0) return seen
        const next = frontier
            .flatMap(([x, y]) => grid.get(x, y).getAdjacentNeighbours(false, c => c.value !== '#'))
            .map(c => [c!.x, c!.y] as Point)
            .filter(p => !seen.has(key(p)))
        const fresh = [...new Map(next.map(p => [key(p), p])).values()]
        return expand(fresh, dist + 1, new Map([...seen, ...fresh.map(p => [key(p), dist + 1] as const)]))
    }
    return expand([start], 0, new Map([[key(start), 0]]))
}

const cheapestAssignment = (costs: number[][]) => {
    const cache = new Map<number, number>()
    const best = (robot: number, taken: number): number => {
        if (robot === costs.length) return 0
        if (!cache.has(taken)) {
            cache.set(taken, Math.min(...costs[robot].map((cost, s) =>
                taken & (1 << s) ? Infinity : cost + best(robot + 1, taken | (1 << s)))))
        }
        return cache.get(taken)!
    }
    return best(0, 0)
}

const solveRegion = (text: string) => {
    const grid = new Grid2D<string>(text)
    const shelters = grid.filter(c => c.value === 'S')
    const costs = grid.filter(c => c.value === '@')
        .map(robot => distancesFrom(grid, [robot.x, robot.y]))
        .map(dist => shelters.map(s => dist.get(key([s.x, s.y])) ?? Infinity))
    return cheapestAssignment(costs)
}

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))

console.log(input.splitDlb().map(solveRegion).product())
