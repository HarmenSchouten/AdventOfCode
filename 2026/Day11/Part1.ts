import "../../utils/index.ts"

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))
const answer = input
    .splitLb()
    .map(x => {
        const [execution, condition] = x.slice(x.indexOf('= ') + 2).split(' if ')
        return {
            result: (acc: number) => eval(execution.replace('acc', String(acc))),
            condition: (acc: number) => !condition ? true : eval(condition.replace('acc', String(acc)))
        }
    })
    .reduce((acc, state) => {
        if (state.condition(acc)) return state.result(acc)
        return acc
    }, 2026)

console.log(answer)