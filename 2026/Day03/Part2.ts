import "../../utils/index.ts"
import { Grid2D } from "../../utils/grid2d.ts";

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))

const grid = new Grid2D<string>(input)
const cells = grid.cells

const hashes: [number, number][] = []
for (let y = 0; y < grid.height; y++)
for (let x = 0; x < grid.width; x++)
    if (cells[y][x] === '#') hashes.push([x, y])

let answer = 0;

for (const [ax, ay] of hashes)
for (const [bx, by] of hashes) {
    const dx = bx - ax, dy = by - ay
    if (dx <= 0 || dy < 0) continue
    if (cells[by + dx]?.[bx - dy] === '#' && cells[ay + dx]?.[ax - dy] === '#') answer++
}

console.log(answer)