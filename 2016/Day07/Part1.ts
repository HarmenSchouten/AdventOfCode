import "../../utils/index.ts"

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))

const answer = input
    .splitLb()
    .reduce((acc, ostate) => {
        const result = [...ostate].reduce((acc, state, idx) => {
            if (state === '[' || state === ']') acc.inSequence = !acc.inSequence
            else {
                const isValid = ostate.slice(idx + 2, idx + 4) === ostate[idx + 1] + state && ostate[idx + 1] !== state
                if (isValid && acc.inSequence) acc.v2 = true
                if (isValid && !acc.inSequence) acc.v1 = true
            }
            return acc
        }, { v1: false, v2: false, inSequence: false })

        if (result.v1 && !result.v2) acc += 1
        return acc
    }, 0)

console.log(answer)