// Uso (desde la raíz, tras `bun run build`): node revisar-llms.mjs
// Lo que exporta cada crate y falta en llms-full.txt, y menciones al origen.
import { readFileSync, readdirSync } from "node:fs"

const full = readFileSync("public/llms-full.txt", "utf8")
const corto = readFileSync("public/llms.txt", "utf8")
const ref = full.slice(full.indexOf("## Referencia de componentes"))
let avisos = 0

for (const slug of readdirSync("components")) {
  const inicio = ref.indexOf(`dokka add ${slug}\n`)
  if (inicio < 0) continue // sin página propia
  const fin = ref.indexOf("\n### ", inicio)
  const bloque = ref.slice(inicio, fin < 0 ? undefined : fin)
  const lib = readFileSync(`components/${slug}/src/lib.rs`, "utf8").split("#[cfg(test)]")[0]
  const faltan = []
  for (const m of lib.matchAll(/pub use ([a-z_0-9]+)(?:::[a-z_0-9]+)*::(\{[^}]*\}|[A-Za-z0-9_]+);/g)) {
    if (m[1].startsWith("dokka_")) continue // reexportado de otro crate
    for (const n of m[2].replace(/[{}]/g, "").split(",").map((x) => x.trim()).filter(Boolean))
      if (!new RegExp(`\\b${n}\\b`).test(bloque)) faltan.push(n)
  }
  if (faltan.length) {
    console.log(`${slug}: falta ${faltan.join(" ")}`)
    avisos++
  }
}

const origen = (corto + full).match(/Dokka(?! Components|-Component)|Preferencias|app de Windows/g)
if (origen) {
  console.log("menciones del origen:", origen.join(", "))
  avisos++
}
console.log(avisos ? `${avisos} avisos` : "sin avisos")
