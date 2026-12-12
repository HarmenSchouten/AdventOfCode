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
const opposite: Record<string, string> = { 'U': 'D', 'R': 'L', 'D': 'U', 'L': 'R' }

const grid = new Grid2D<string>(input)
const traces = grid.filter(cell => cell.value !== '#')

const cellToKey = (cell: Grid2DCell<string>) => `${cell.x},${cell.y}`

const options = new Map<string, string[]>(traces.map(cell => [
    cellToKey(cell),
    cell.value === '.' ? Object.keys(shapes) : [cell.value!]
]))

const neighbours = (cell: Grid2DCell<string>) => [
    { direction: 'U', cell: cell.up() },
    { direction: 'R', cell: cell.right() },
    { direction: 'D', cell: cell.down() },
    { direction: 'L', cell: cell.left() },
].map(side => ({ direction: side.direction, options: options.get(cellToKey(side.cell)) ?? [] }))

const fits = (cell: Grid2DCell<string>, shape: string) => neighbours(cell)
    .every(side => shapes[shape].includes(side.direction)
        ? side.options.some(o => shapes[o].includes(opposite[side.direction]))
        : side.options.length === 0 || side.options.some(o => !shapes[o].includes(opposite[side.direction])))

while (true) {
    let changed = false
    for (const cell of traces) {
        const current = options.get(cellToKey(cell))!
        if (current.length <= 1) continue

        const remaining = current.filter(shape => fits(cell, shape))
        if (remaining.length === current.length) continue

        options.set(cellToKey(cell), remaining)
        changed = true
    }
    if (!changed) break
}

const answer = traces
    .filter(cell => options.get(cellToKey(cell))!.length === 1)
    .map(cell => cost[options.get(cellToKey(cell))![0]] * (1 + cell.y + 1000 * cell.x))
    .sum()

console.log(answer)
