import "../../utils/index.ts"

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))
const line = input.splitLb().join('')
const cols = Array.from({ length: line.length })
let p = 1;
for (; p < line.length; p++) {
    cols.fill('?', 0, p)
    let isValid = true;
    for (let i = 0; i < line.length; i++) {
        const char = line[i]
        if (char === '?') continue;
        const idx = i % p
        if (cols[idx] === '?') cols[idx] = char
        else if (cols[idx] !== char) {
            isValid = false;
            break;
        }
    }
    if (isValid) break;
}
console.log(p)