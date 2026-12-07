import "../../utils/index.ts"

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))

type Equation = { coef: Map<string, number>, rhs: Point }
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


const toEquation = (rule: Rule): Equation => {
    if (rule.kind === 'at') return { coef: new Map([[rule.key, 1]]), rhs: rule.at }
    if (rule.kind === 'delta') return { coef: new Map([[rule.key, 1], [rule.from, -1]]), rhs: rule.delta }
    return { coef: new Map([[rule.key, 1], [rule.a, -0.5], [rule.b, -0.5]]), rhs: [0, 0] }
}

// eq -= factor * other
const subtract = (eq: Equation, other: Equation, factor: number) => {
    for (const [name, c] of other.coef) {
        const v = (eq.coef.get(name) ?? 0) - factor * c
        if (Math.abs(v) < 1e-9) eq.coef.delete(name)
        else eq.coef.set(name, v)
    }
    eq.rhs = [eq.rhs[0] - factor * other.rhs[0], eq.rhs[1] - factor * other.rhs[1]]
}

// Gauss-Jordan: each pivot equation has coefficient 1 on its own name and contains no other pivot's name.
// A name is solved exactly when its pivot equation has nothing left but itself.
const pivots = new Map<string, Equation>()
for (const eq of rules.map(toEquation)) {
    for (const [name, p] of pivots) {
        const c = eq.coef.get(name)
        if (c) subtract(eq, p, c)
    }
    const [name, c] = eq.coef.entries().next().value ?? []
    if (name === undefined || c === undefined) continue // redundant equation
    for (const [n, v] of eq.coef) eq.coef.set(n, v / c)
    eq.rhs = [eq.rhs[0] / c, eq.rhs[1] / c]
    for (const pivot of pivots.values()) {
        const f = pivot.coef.get(name)
        if (f) subtract(pivot, eq, f)
    }
    pivots.set(name, eq)
}

const solve = (name: string): Point | undefined => {
    const eq = pivots.get(name)
    return eq && eq.coef.size === 1 ? eq.rhs.map(Math.round) as Point : undefined
}

console.log(solve('X')?.join(','))