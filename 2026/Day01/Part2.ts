import "../../utils/index.ts"

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))

const answer = [...Map.groupBy(input.ints(), x => x)]
    .sort((a, b) => a[1].length - b[1].length)
    .slice(0, 3)
    .map(([n]) => n)
    .product()

console.log(answer)