import "../../utils/index.ts"

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))

const answer = input
    .splitLb()
    .reduce((acc, line) => {
        const parts = line.split(/[\[\]]/);
        const su = parts.filter((_, i) => i % 2 === 0)
        const hy = parts.filter((_, i) => i % 2 !== 0)
        const aba:[string, string][] = []

        for (let i = 0; i < su.length; i++)
        for (let j = 0; j + 2 < su[i].length; j++) {
            if (su[i][j] === su[i][j + 2]) aba.push([
                su[i][j] + su[i][j + 1] + su[i][j + 2],
                su[i][j + 1] + su[i][j] + su[i][j + 1]
            ])
        }

        if (aba.some(x => hy.some(y => y.includes(x[1])))) acc += 1
        return acc
    }, 0)

console.log(answer)