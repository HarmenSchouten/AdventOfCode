import { Grid2D } from "../../utils/grid2d.ts";
import "../../utils/index.ts"

const distancesFrom = (sources: number[], neighbours: (p: number) => number[]) => {
    const expand = (frontier: number[], dist: number, seen: Map<number, number>): Map<number, number> => {
        if (frontier.length === 0) return seen
        const fresh = [...new Set(frontier.flatMap(neighbours).filter(p => !seen.has(p)))]
        return expand(fresh, dist + 1, new Map([...seen, ...fresh.map(p => [p, dist + 1] as const)]))
    }
    return expand(sources, 0, new Map(sources.map(p => [p, 0])))
}

const aStar = <T>(
    start: T,
    next: (state: T) => T[],
    estimate: (state: T) => number,
    isGoal: (state: T) => boolean,
    key: (state: T) => string,
) => {
    const buckets: [T, number][][] = []
    const push = (state: T, cost: number) => (buckets[cost + estimate(state)] ??= []).push([state, cost])
    const closed = new Set<string>()

    push(start, 0)
    for (let f = 0; f < buckets.length; f++) {
        for (const [state, cost] of buckets[f] ?? []) {
            if (closed.has(key(state))) continue
            closed.add(key(state))
            if (isGoal(state)) return cost
            next(state).forEach(n => push(n, cost + 1))
        }
    }
    return Infinity
}

const solveRegion = (text: string) => {
    const grid = new Grid2D<string>(text)
    const index = (c: { x: number, y: number }) => c.y * grid.width + c.x
    const steps = [-grid.width, grid.width, -1, 1]

    const open = new Set(grid.filter(c => c.value !== '#').map(index))
    const shelters = grid.filter(c => c.value === 'S').map(index)
    const robots = grid.filter(c => c.value === '@').map(index)

    const toShelter = distancesFrom(shelters, p => steps.map(s => p + s).filter(n => open.has(n)))

    const broadcast = (positions: number[], step: number) => positions
        .toSorted((a, b) => (b - a) * Math.sign(step))
        .reduce<number[]>((placed, p) =>
            [...placed, open.has(p + step) && !placed.includes(p + step) ? p + step : p], [])

    return aStar(
        robots,
        positions => steps.map(step => broadcast(positions, step)),
        positions => Math.max(...positions.map(p => toShelter.get(p) ?? Infinity)),
        positions => positions.every(p => shelters.includes(p)),
        positions => positions.toSorted((a, b) => a - b).join(","),
    )
}

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))

console.log(input.splitDlb().map(solveRegion).product())
