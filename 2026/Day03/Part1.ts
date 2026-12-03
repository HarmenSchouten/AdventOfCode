import "../../utils/index.ts"
import { Grid2D } from "../../utils/grid2d.ts";


const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))

const grid = new Grid2D<string>(input)
const cells = grid.cells

let answer = 0;
for (let w = 1; w < grid.width; w++)
for (let x = 0; x + w < grid.width; x++)
for (let y = 0; y + w < grid.height; y++)
    if (cells[y][x] === '#' && cells[y][x+w] === '#' && cells[y+w][x] === '#' && cells[y+w][x+w] === '#') answer++

console.log(answer)