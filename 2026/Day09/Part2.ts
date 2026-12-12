import "../../utils/index.ts"
import { Grid2D, Grid2DCell } from "../../utils/grid2d.ts";

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))

const shapes: Record<string, string[]> = {
    '|': ['U', 'D'],
    '-': ['L', 'R'],
    'F': ['D', 'R'],
    '7': ['D', 'L'],
    'L': ['U', 'R'],
    'J': ['U', 'L'],
}
const cost: Record<string, number> = { '|': 2, '-': 3, 'F': 5, '7': 7, 'L': 11, 'J': 13 }

type Side = { direction: string, neighbour: string, edge: string }
type State = { edges: Map<string, boolean>, ends: Map<string, string>, connections: number }

const grid = new Grid2D<string>(input)
const traces = grid.filter(cell => cell.value !== '#')

const cellToKey = (cell: Grid2DCell<string>) => `${cell.x},${cell.y}`
const edgeToKey = (a: Grid2DCell<string>, b: Grid2DCell<string>) =>
    a.x < b.x || a.y < b.y ? `${cellToKey(a)}-${cellToKey(b)}` : `${cellToKey(b)}-${cellToKey(a)}`

const sides = new Map<string, Side[]>(traces.map(cell => [
    cellToKey(cell),
    [
        { direction: 'U', cell: cell.up() },
        { direction: 'R', cell: cell.right() },
        { direction: 'D', cell: cell.down() },
        { direction: 'L', cell: cell.left() },
    ]
        .filter(side => side.cell.value !== undefined && side.cell.value !== '#')
        .map(side => ({ direction: side.direction, neighbour: cellToKey(side.cell), edge: edgeToKey(cell, side.cell) }))
]))

const queue: string[] = []

const setEdge = (state: State, key: string, side: Side, connected: boolean) => {
    const current = state.edges.get(side.edge)
    if (current !== undefined) return current === connected

    state.edges.set(side.edge, connected)
    queue.push(key, side.neighbour)
    if (!connected) return true

    const endA = state.ends.get(key) ?? key
    const endB = state.ends.get(side.neighbour) ?? side.neighbour
    if (endA === side.neighbour && state.connections + 1 !== traces.length) return false

    state.ends.set(endA, endB)
    state.ends.set(endB, endA)
    state.connections++
    queue.push(endA, endB)
    return true
}

const check = (state: State, key: string) => {
    const connected = sides.get(key)!.filter(side => state.edges.get(side.edge)).length
    const open = sides.get(key)!.filter(side => !state.edges.has(side.edge))

    if (connected > 2 || connected + open.length < 2) return false
    if (connected === 2) return open.every(side => setEdge(state, key, side, false))
    if (connected + open.length === 2) return open.every(side => setEdge(state, key, side, true))
    if (connected === 1) return open
        .filter(side => (state.ends.get(key) ?? key) === side.neighbour && state.connections + 1 !== traces.length)
        .every(side => setEdge(state, key, side, false))
    return true
}

const propagate = (state: State) => {
    while (queue.length) {
        if (!check(state, queue.pop()!)) {
            queue.length = 0
            return false
        }
    }
    return true
}

const solve = (state: State): State | undefined => {
    if (!propagate(state)) return
    if (state.connections === traces.length) return state

    const [branch] = [...sides.entries()]
        .map(([key, cellSides]) => {
            const open = cellSides.filter(side => !state.edges.has(side.edge))
            const isLoose = cellSides.some(side => state.edges.get(side.edge))
            return { key, open, score: isLoose ? open.length : open.length + 10 }
        })
        .filter(item => item.open.length)
        .sort((a, b) => a.score - b.score)

    for (const side of branch.open) {
        const next = { edges: new Map(state.edges), ends: new Map(state.ends), connections: state.connections }
        if (!setEdge(next, branch.key, side, true)) continue
        const solved = solve(next)
        if (solved) return solved
    }
}

const start: State = { edges: new Map(), ends: new Map(), connections: 0 }
traces
    .filter(cell => cell.value! in shapes)
    .forEach(cell => sides.get(cellToKey(cell))!
        .forEach(side => setEdge(start, cellToKey(cell), side, shapes[cell.value!].includes(side.direction))))
queue.push(...sides.keys())

const solved = solve(start)!

const answer = traces
    .map(cell => {
        const directions = sides.get(cellToKey(cell))!
            .filter(side => solved.edges.get(side.edge))
            .map(side => side.direction)
        const shape = Object.keys(shapes).find(shape => shapes[shape].every(d => directions.includes(d)))!
        return cost[shape] * (1 + cell.y + 1000 * cell.x)
    })
    .sum()

console.log(answer)
