import "../../utils/index.ts"

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))

type Snailfish = { value: number, depth: number }[]

const add = (a: Snailfish, b: Snailfish) => {
    return a.concat(b).map(x => ({ ...x, depth: x.depth + 1 }))
}

const explode = (snailfish: Snailfish) => {
    const idx = snailfish.findIndex(x => x.depth > 4)
    if (idx === -1) return false
    const pairIdx = idx + 1
    if (snailfish[idx - 1]) snailfish[idx - 1].value += snailfish[idx].value
    if (snailfish[pairIdx + 1]) snailfish[pairIdx + 1].value += snailfish[pairIdx].value
    snailfish.splice(idx, 2, { value: 0, depth: 4 })
    return true
}

const split = (snailfish: Snailfish) => {
    const idx = snailfish.findIndex(x => x.value >= 10)
    if (idx == -1) return false
    const left = Math.floor(snailfish[idx].value / 2)
    const right = Math.ceil(snailfish[idx].value / 2)
    const depth = snailfish[idx].depth + 1
    snailfish.splice(idx, 1, { value: left, depth }, { value: right, depth })
    return true
}

const magnitude = (snailfish: Snailfish) => {
    while (snailfish.length !== 1) {
        const maxDepth = Math.max(...snailfish.map(x => x.depth))
        const idx = snailfish.findIndex(x => x.depth === maxDepth)
        const left = snailfish[idx]
        const right = snailfish[idx + 1]
        snailfish.splice(idx, 2, { value: 3 * left.value + 2 * right.value, depth: left.depth - 1})
    }
    return snailfish[0].value
}

const fishes = input
    .splitLb()
    .map(line => {
        const { list } = [...line].reduce((acc, state) => {
            if (state === ',') return acc
            if (state === '[') acc.depth += 1
            if (state === ']') acc.depth -= 1
            if (state.isDigit()) acc.list.push({ value: Number(state), depth: acc.depth })
            return acc
        }, { list: [], depth: 0 } as { list: Snailfish, depth: number })

        return list
    })

const resolve = (a: Snailfish, b: Snailfish) => {
    const result = add(a, b)
    while (explode(result) || split(result)) { }
    return magnitude(result)
}

let maxMagnitude = 0
for (let i = 0; i < fishes.length; i++)
for (let j = 0; j < fishes.length; j++) {
    maxMagnitude = Math.max(resolve(fishes[i], fishes[j]), maxMagnitude)
    maxMagnitude = Math.max(resolve(fishes[j], fishes[i]), maxMagnitude)
}

console.log(maxMagnitude)