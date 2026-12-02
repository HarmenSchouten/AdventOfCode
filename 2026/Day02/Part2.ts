import "../../utils/index.ts"

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))
const sortPattern = "rvbgyo"
const pattern = "roygbv"

let currentIdx = 0
let distance = 0
for (const char of [...input].sort((a, b) => sortPattern.indexOf(a) - sortPattern.indexOf(b))) {
    const nextIdx = pattern.indexOf(char)
    distance += ((nextIdx - currentIdx - 1 + pattern.length) % pattern.length) + 1
    currentIdx = nextIdx
}

console.log(distance)