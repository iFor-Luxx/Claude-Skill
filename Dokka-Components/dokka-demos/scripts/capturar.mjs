// Uso: node capturar.mjs <slug> <pasos.js> <hoja.png>
// Abre la página del componente en Edge sin interfaz, ejecuta los pasos y junta
// las capturas en una sola imagen. Necesita `bun run dev` en el puerto 4321.
import { spawn } from "node:child_process"
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

const [, , slug, archivo, salida] = process.argv
if (!salida) throw new Error("uso: capturar.mjs <slug> <pasos.js> <hoja.png>")
const PUERTO = 9341
const edge = spawn(
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  ["--headless=new", "--disable-gpu", `--remote-debugging-port=${PUERTO}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), "captura-"))}`, "about:blank"],
  { stdio: "ignore" },
)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let page
for (let i = 0; i < 60 && !page; i++) {
  try {
    page = (await (await fetch(`http://127.0.0.1:${PUERTO}/json`)).json()).find((t) => t.type === "page")
  } catch {}
  if (!page) await sleep(250)
}
if (!page) throw new Error("Edge no respondió")
const ws = new WebSocket(page.webSocketDebuggerUrl)
await new Promise((r) => (ws.onopen = r))
let id = 0
const pendientes = new Map()
const errores = []
ws.onmessage = (e) => {
  const m = JSON.parse(e.data)
  if (m.id && pendientes.has(m.id)) pendientes.get(m.id)(m.result)
  if (m.method === "Runtime.exceptionThrown") errores.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text)
}
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const n = ++id
    pendientes.set(n, resolve)
    ws.send(JSON.stringify({ id: n, method, params }))
  })
const js = async (expression) => (await send("Runtime.evaluate", { returnByValue: true, expression })).result.value
const medidas = (width, height, escala) => send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: escala, mobile: false })

await send("Page.enable")
await send("Runtime.enable")
await medidas(1280, 1000, 2)
await send("Page.navigate", { url: `http://localhost:4321/catalogo/${slug}` })
await sleep(4000)

const marco = () => js("(() => { const r = document.querySelector('#demo').getBoundingClientRect(); return [r.x, r.y, r.width, r.height] })()")
const [, , ancho, alto] = await marco()
const raton = async (type, x, y) => {
  const f = await marco()
  const suelto = type === "mouseReleased"
  await send("Input.dispatchMouseEvent", { type, x: f[0] + x, y: f[1] + y, button: "left", buttons: suelto ? 0 : 1, clickCount: 1 })
}
const clic = async (x, y, espera = 900) => {
  const f = await marco()
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: f[0] + x, y: f[1] + y, button: "none", buttons: 0 })
  await raton("mousePressed", x, y)
  await sleep(50)
  await raton("mouseReleased", x, y)
  await sleep(espera)
}
const tecla = async (key, modifiers = 0) => {
  const text = key.length === 1 ? key : undefined
  await send("Input.dispatchKeyEvent", { type: "keyDown", key, text, modifiers })
  await send("Input.dispatchKeyEvent", { type: "keyUp", key, modifiers })
  await sleep(100)
}
const estilo = async (nombre) => {
  await js(`document.querySelector('[data-estilo="${nombre}"]').click()`)
  await sleep(900)
}
const oscuro = async (si) => {
  await js(`document.documentElement.classList.toggle('dark', ${si})`)
  await sleep(700)
}
const capturas = []
const foto = async () => {
  const f = await marco()
  const s = await send("Page.captureScreenshot", { format: "png", clip: { x: f[0], y: f[1], width: f[2], height: f[3], scale: 1 } })
  capturas.push(s.data)
}

const pasos = readFileSync(archivo, "utf8")
const Funcion = Object.getPrototypeOf(async () => {}).constructor
await new Funcion("foto", "clic", "raton", "tecla", "estilo", "oscuro", "sleep", "js", "send", "ancho", "alto", pasos)(
  foto, clic, raton, tecla, estilo, oscuro, sleep, js, send, ancho, alto,
)
await js("document.documentElement.classList.remove('dark')")

const html = "<body style='margin:4px;background:#777;display:grid;grid-template-columns:660px 660px;gap:6px;align-content:start'>" +
  capturas.map((c) => `<img src='data:image/png;base64,${c}' style='width:660px'>`).join("")
await medidas(1334, 600, 1)
await send("Page.navigate", { url: "about:blank" })
await sleep(500)
await js(`document.open(); document.write(${JSON.stringify(html)}); document.close()`)
await sleep(1500)
const total = Math.ceil(await js("document.body.scrollHeight")) + 8
await medidas(1334, total, 1)
await sleep(500)
const hoja = await send("Page.captureScreenshot", { format: "png" })
writeFileSync(salida, Buffer.from(hoja.data, "base64"))
console.log(`${capturas.length} capturas en ${salida}; demo de ${ancho}×${alto}`)
if (errores.length) console.log("errores:", errores.join("\n"))
ws.close()
edge.kill()
process.exit(0)
