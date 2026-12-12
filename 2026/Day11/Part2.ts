import "../../utils/index.ts"

// w starting values currently sit on every integer in [lo, hi]
type Segment = { lo: bigint, hi: bigint, w: bigint }

const max = (a: bigint, b: bigint) => a > b ? a : b
const min = (a: bigint, b: bigint) => a < b ? a : b
const clip = (s: Segment, lo: bigint, hi: bigint): Segment[] =>
    max(s.lo, lo) <= min(s.hi, hi) ? [{ ...s, lo: max(s.lo, lo), hi: min(s.hi, hi) }] : []

// Moved segments land on top of ones that stayed put, so overlaps have to be summed:
// sweep the +w/-w boundary events and rebuild disjoint segments from the running weight.
const normalise = (segments: Segment[]): Segment[] => {
    const deltas = segments
        .flatMap(s => [[s.lo, s.w], [s.hi + 1n, -s.w]] as const)
        .reduce((m, [x, d]) => m.set(x, (m.get(x) ?? 0n) + d), new Map<bigint, bigint>())
    const points = [...deltas.keys()].sort((a, b) => a < b ? -1 : a > b ? 1 : 0)
    return points
        .slice(0, -1)
        .reduce(({ w, out }, x, i) => {
            const weight = w + deltas.get(x)!
            return { w: weight, out: weight === 0n ? out : [...out, { lo: x, hi: points[i + 1] - 1n, w: weight }] }
        }, { w: 0n, out: [] as Segment[] })
        .out
}

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))
const answer = input
    .splitLb()
    .map(line => {
        const [, add, sub, op, t] = line.match(/^acc = (?:acc \+ (-?\d+)|(-?\d+) - acc)(?: if acc ([<>]) (-?\d+))?$/)!
        // each piece maps one-to-one, so a segment moves as a whole: shifted, or mirrored with its ends swapped
        const move = add !== undefined
            ? (s: Segment): Segment => ({ ...s, lo: s.lo + BigInt(add), hi: s.hi + BigInt(add) })
            : (s: Segment): Segment => ({ ...s, lo: BigInt(sub) - s.hi, hi: BigInt(sub) - s.lo })
        if (!op) return (s: Segment) => [move(s)]

        const threshold = BigInt(t)
        const fires = (s: Segment) => op === '<' ? clip(s, s.lo, threshold - 1n) : clip(s, threshold + 1n, s.hi)
        const skips = (s: Segment) => op === '<' ? clip(s, threshold, s.hi) : clip(s, s.lo, threshold)
        return (s: Segment) => [...fires(s).map(move), ...skips(s)]
    })
    .reduce(
        (segments, step) => normalise(segments.flatMap(step)),
        [{ lo: BigInt(Number.MIN_SAFE_INTEGER), hi: BigInt(Number.MAX_SAFE_INTEGER), w: 1n }]
    )
    .find(s => s.lo <= 2026n && 2026n <= s.hi)
    ?.w ?? 0n

console.log(answer.toString())
