import "../../utils/index.ts"

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))
const [seedLine, startLine, lenLine] = input.splitLb()
const seed = seedLine.split(' ')[1]
const start = startLine.ints()[0] - 1
const length = lenLine.ints()[0]

const chars = [...seed]
for (let i = 1; chars.length < start + length; i++)
    for (let j = 2 * i - 2; j >= i - 1; j--) chars.push(chars[j])

console.log(chars.slice(start, start + length).join(''))
