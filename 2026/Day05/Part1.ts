import "../../utils/index.ts"

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))

const instructions = input.split(' ').map(x => x.slice(1, -1))

const solveNumber = (number: number, button: string) => {
    if (button.startsWith('*')) return number * Number(button.slice(1))
    if (button.startsWith('/')) return Math.floor(number / Number(button.slice(1)))
    if (/^\d+$/.test(button)) return Number(`${number}${button}`)
    if (button === 'bksp') return Number(String(number).slice(0, -1))
    if (button === 'oct') return Number(number.toString(8))
    if (button.includes('->')) {
        const [left, right] = button.ints()
        return Number(String(number).replaceAll(String(left), String(right)))
    }
    return number
}

let queue = new Set<number>([0])
const seen = new Set<number>([0])

for (let i = 0; i < 3; i++) {
    const next = new Set<number>()

    for (const n of queue)
    for (const button of instructions) {
        const number = solveNumber(n, button)
        if (!seen.has(number)) {
            next.add(number)
            seen.add(number)
        }
    }

    queue = next
}

console.log([...seen.values()].sum())