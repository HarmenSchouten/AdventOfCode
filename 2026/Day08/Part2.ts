import "../../utils/index.ts"

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))
const [seedLine, startLine, lenLine] = input.splitLb()
const seed = seedLine.split(' ')[1]
const start = startLine.ints()[0] + 100000000000000 - 1
const length = lenLine.ints()[0]

const chunkStart = (i: number) => seed.length + i * (i - 1) / 2
const charAtPos = (position: number): string => {
    while (position >= seed.length) {
        let i = Math.floor((1 + Math.sqrt(1 + 8 * (position - seed.length))) / 2)
        while (chunkStart(i) > position) i--
        while (chunkStart(i + 1) <= position) i++
        position = 2 * i - 2 - (position - chunkStart(i))
    }
    return seed[position]
}

let out = ''
for (let q = start; q < start + length; q++) out += charAtPos(q)
console.log(out)