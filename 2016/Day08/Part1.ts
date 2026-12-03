import "../../utils/index.ts"

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))

const screen = Array.from({ length: 6 }, () => Array<string>(50).fill(' '))
const rotate = <T>(a: T[], n: number) => a.map((_, i) => a.at((i - n) % a.length)!)

for (const line of input.splitLb()) {
    const [a, b] = line.ints()
    if (line.startsWith('rect')) for (let y = 0; y < b; y++) screen[y].fill('#', 0, a)
    else if (line.includes('row')) screen[a] = rotate(screen[a], b)
    else rotate(screen.map(r => r[a]), b).forEach((v, y) => screen[y][a] = v)
}

console.log(screen.map(x => x.filter(x => x === '#').length).sum())