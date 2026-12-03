import "../../utils/index.ts"

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))
const lines = input.splitLb()
let answer = ''
for (let i =  0; i < lines[0].length; i++) {
    answer += [...Map.groupBy(lines.map(x => x[i]), x => x)]
        .sort((a, b) => b[1].length - a[1].length)
        .at(0)?.[0]
}

console.log(answer)