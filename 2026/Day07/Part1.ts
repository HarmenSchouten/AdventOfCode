import "../../utils/index.ts"

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))

type Point = [number, number]
type Rule =
    | { key: string, kind: 'at', at: Point }
    | { key: string, kind: 'delta', from: string, delta: Point }
    | { key: string, kind: 'between', a: string, b: string }

const pair = (s: string) => s.split(',').map(Number) as Point

const rules = input
    .splitLb()
    .map((line): Rule => {
        const parts = line.split(' ')
        if (parts[2] === 'at') return { key: parts[0], kind: "at", at: pair(parts[3]) }
        if (parts[2] === 'between') return { key: parts[0], kind: "between", a: parts[3], b: parts[5] }
        return { key: parts[0], kind: "delta", from: parts[4], delta: pair(parts[2]) }
    })

const positionMap = new Map<string, Point>()

const apply = (rule: Rule): Point | undefined => {
    if (rule.kind === 'at') return rule.at
    if (rule.kind === 'delta') {
        const f = positionMap.get(rule.from)
        return f && [f[0] + rule.delta[0], f[1] + rule.delta[1]]
    }
    const a = positionMap.get(rule.a), b = positionMap.get(rule.b)
    return a && b && [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
}

let changed = true
while (changed) {
    changed = false
    for (const rule of rules) {
        if (positionMap.has(rule.key)) continue
        const p = apply(rule)
        if (p) { 
            positionMap.set(rule.key, p); 
            changed = true 
        }
    }
}

console.log(positionMap.get('SHOVEL')?.join(','))