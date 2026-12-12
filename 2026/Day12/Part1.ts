import "../../utils/index.ts"

type Door = { side: number, index: number }  // side 0..3 = up, right, down, left; index = room offset along that side
type Block = { doors: Door[], dist: number[][] }
type Graph = [number, number][][]            // node -> [neighbour, cost][]

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))
const rooms = new Map(input
    .split('Room "')
    .slice(1)
    .map(chunk => {
        const lines = chunk.splitLb().slice(1).filter(Boolean)
        return [chunk[0], { recursive: lines.slice(0, lines[0].length), mundane: lines.slice(lines[0].length) }] as const
    }))

const size = rooms.get('T')!.recursive.length
const centre = (size - 1) / 2
const offsets = [[-1, 0], [0, 1], [1, 0], [0, -1]]
const inside = (r: number, c: number) => r >= 0 && c >= 0 && r < size && c < size

const shortest = (graph: Graph, source: number) => {
    const dist = graph.map(() => Infinity), done = graph.map(() => false)
    dist[source] = 0
    for (let u = source; u !== -1; u = dist.reduce((best, d, i) => !done[i] && d < (best === -1 ? Infinity : dist[best]) ? i : best, -1)) {
        done[u] = true
        graph[u].forEach(([v, cost]) => dist[v] = Math.min(dist[v], dist[u] + cost))
    }
    return dist
}

const prune = (block: Block): Block => {
    const live = block.doors
        .map((_, i) => i)
        .filter(i => block.dist[i].some((d, j) => j !== i && d < Infinity))
    return { doors: live.map(i => block.doors[i]), dist: live.map(i => live.map(j => block.dist[i][j])) }
}

const solveBlock = (graph: Graph, outer: { node: number, door: Door }[]): Block => prune({
    doors: outer.map(o => o.door),
    dist: outer.map(o => shortest(graph, o.node)).map(dist => outer.map(p => dist[p.node])),
})

const mundane = (name: string): Block => {
    const cells = rooms.get(name)!.mundane
    const graph: Graph = cells.flatMap((row, r) => [...row].map((_, c) => cells[r][c] !== '.' ? [] : offsets
        .map(([dr, dc]) => [r + dr, c + dc])
        .filter(([nr, nc]) => inside(nr, nc) && cells[nr][nc] === '.')
        .map(([nr, nc]) => [nr * size + nc, 1] as [number, number])))
    const doorCells = [[0, centre], [centre, size - 1], [size - 1, centre], [centre, 0]]
    return solveBlock(graph, doorCells.map(([r, c], side) => ({ node: r * size + c, door: { side, index: 0 } })))
}

const memo = new Map<string, Block>()
const recursive = (name: string, level: number): Block => {
    const subs = rooms.get(name)!.recursive.map(row => [...row].map(ch => block(ch, level - 1)))
    const span = size ** (level - 1)
    const first = subs.flat().reduce((acc, b) => [...acc, acc.at(-1)! + b.doors.length], [0])  // node id of each sub-block's first door
    const node = (r: number, c: number, i: number) => first[r * size + c] + i
    const doorAt = (r: number, c: number, side: number, index: number) => subs[r][c].doors.findIndex(d => d.side === side && d.index === index)

    const graph: Graph = subs.flatMap((row, r) => row.flatMap((sub, c) => sub.doors.map((door, i) => {
        const within = sub.dist[i].flatMap((d, j) => j !== i && d < Infinity ? [[node(r, c, j), d] as [number, number]] : [])
        const [nr, nc] = [r + offsets[door.side][0], c + offsets[door.side][1]]
        const j = inside(nr, nc) ? doorAt(nr, nc, (door.side + 2) % 4, door.index) : -1
        return j === -1 ? within : [...within, [node(nr, nc, j), 1] as [number, number]]
    })))

    const outer = subs.flatMap((row, r) => row.flatMap((sub, c) => sub.doors.flatMap((door, i) =>
        [r === 0, c === size - 1, r === size - 1, c === 0][door.side]
            ? [{ node: node(r, c, i), door: { side: door.side, index: (door.side % 2 === 0 ? c : r) * span + door.index } }]
            : [])))
    return solveBlock(graph, outer)
}
const block = (name: string, level: number): Block => {
    const key = `${name}${level}`
    if (!memo.has(key)) memo.set(key, level === 0 ? mundane(name) : recursive(name, level))
    return memo.get(key)!
}

const workshop = block('T', 9)
const sideDoors = (side: number) => workshop.doors.flatMap((d, i) => d.side === side ? [i] : [])
const answer = Math.min(...sideDoors(3).flatMap(i => sideDoors(1).map(j => workshop.dist[i][j])))

console.log(answer)
