import "../../utils/index.ts"

const input = await Deno.readTextFile(new URL("./input.txt", import.meta.url))

const answer = input
    .splitLb()
    .map(line => {
        const cols = Array.from({ length: line.length })
        for (let p = 1; p < line.length; p++) {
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
            if (isValid) return p
        }

        return line.length
    })
    .sum()

console.log(answer)