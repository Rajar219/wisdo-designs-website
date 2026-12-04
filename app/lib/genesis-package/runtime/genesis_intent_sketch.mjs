// Pure browser inference for the experimental quantized student. No fetch or storage.
export function createIntentSketch(model) {
    const { width, classes, scales, bias } = model;
    if (model.schema !== 1 || model.production_enabled !== false || ![4096, 8192, 16384].includes(width) ||
        JSON.stringify(classes) !== '["commercial","company","knowledge","other","social"]' ||
        scales.length !== classes.length || bias.length !== classes.length ||
        scales.some(value => !Number.isFinite(value) || value <= 0) || bias.some(value => !Number.isFinite(value))) {
        throw new TypeError("Invalid experimental classifier");
    }
    const bytes = Uint8Array.from(atob(model.int8_base64), char => char.charCodeAt(0));
    if (bytes.length !== width * classes.length) throw new TypeError("Invalid classifier coefficient count");
    const coefficients = new Int8Array(bytes.buffer);
    function score(input) {
        if (typeof input !== "string" || input.length > 1024) throw new TypeError("Invalid classifier input");
        const words = input.normalize("NFKC").toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
        if (!words.length) return null;
        const line = Array.from("^" + words.join(" ") + "$");
        const counts = new Map();
        let mass = 0;
        function add(feature) {
            let hash = 2166136261;
            for (const char of feature) hash = Math.imul(hash ^ char.codePointAt(0), 16777619);
            const index = (hash >>> 0) % width;
            counts.set(index, (counts.get(index) ?? 0) + 1);
            mass++;
        }
        words.forEach((word, index) => {
            add("w:" + word);
            if (index) add("b:" + words[index - 1] + " " + word);
        });
        for (const size of [2, 3, 4, 5]) {
            for (let offset = 0; offset + size <= line.length; offset++) {
                add("c:" + line.slice(offset, offset + size).join(""));
            }
        }
        const logits = bias.map((base, label) => {
            let dot = 0;
            for (const [index, count] of counts) dot += coefficients[label * width + index] * Math.sqrt(count / mass);
            return base + scales[label] * dot;
        });
        const peak = Math.max(...logits);
        const ranking = logits.map((value, i) => ({ label: classes[i], weight: Math.exp(value - peak) }))
            .sort((a, b) => b.weight - a.weight);
        const total = ranking.reduce((sum, item) => sum + item.weight, 0);
        return { intent: ranking[0].label, confidence: ranking[0].weight / total,
            margin: (ranking[0].weight - ranking[1].weight) / total, logits };
    }
    return { score, version: model.version };
}
