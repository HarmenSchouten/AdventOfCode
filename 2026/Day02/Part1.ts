import "../../utils/index.ts"

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))
const pattern = "roygbv"

let currentIdx = 0
let distance = 0
for (const char of input) {
    const nextIdx = pattern.indexOf(char)
    distance += ((nextIdx - currentIdx - 1 + pattern.length) % pattern.length) + 1
    currentIdx = nextIdx
}

console.log(distance)