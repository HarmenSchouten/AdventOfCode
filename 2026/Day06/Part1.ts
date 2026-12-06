import "../../utils/index.ts"

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))

const map = input
    .splitLb()
    .map(x => {
        const [start, connectsStr] = x.split('-')
        return {
            start: Number(start),
            connects: connectsStr.ints()
        }
    })
    .reduce((acc, state) => {
        const lines = state.connects.flatMap(c => [[c, state.start], [state.start, c]])
        for (const line of lines) {
            const current = acc.get(line[0]) ?? new Set([])
            current.add(line[1])
            acc.set(line[0], current)
        }
        return acc
    }, new Map<number, Set<number>>())

while (map.size > 1) {
    const edges = [...map.keys()].filter(x => map.get(x)!.size < 4)
    for (const edge of edges) {
        for (const neighbour of map.get(edge)!) {
            map.get(neighbour)!.delete(edge)
        }
        map.delete(edge)
    }
}

console.log([...map.entries()][0][0])
