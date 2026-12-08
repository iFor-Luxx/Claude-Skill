#!/usr/bin/env bash
# Uso: guia-apple.sh <pagina> <carpeta-nueva>
# Baja el texto (out.txt) y las imágenes de una página de la guía de diseño de Apple.
set -e
[ -n "$1" ] && [ -n "$2" ] || { echo "uso: guia-apple.sh <pagina> <carpeta-nueva>"; exit 1; }
mkdir -p "$2" && cd "$2"
curl -s "https://developer.apple.com/tutorials/data/design/human-interface-guidelines/$1.json" -o d.json
node -e '
const j = require(process.argv[1]); const out = []
const walk = (n) => {
  if (!n || typeof n !== "object") return
  if (n.type === "text") out.push(n.text)
  if (n.type === "codeVoice") out.push(n.code)
  if (n.type === "heading") out.push("\n## " + n.text + "\n")
  if (n.type === "paragraph") out.push("\n")
  if (n.type === "image") out.push("[img " + n.identifier + "]")
  for (const v of Object.values(n)) if (typeof v === "object") walk(v)
}
walk(j.primaryContentSections)
console.log(out.join("").replace(/\n\n+/g, "\n"))
console.log(Object.keys(j.references).filter((k) => /png|jpg/.test(k) && !/thumbnail|image-card|components.png/.test(k)).join(" "))
' "$(cygpath -m "$PWD/d.json" 2>/dev/null || echo "$PWD/d.json")" > out.txt
cat out.txt
for n in $(tail -1 out.txt); do
  b=${n%.png}
  curl -s -o "$b.png" "https://developer.apple.com/tutorials/images/com.apple.HIG/$b@2x.png"
done
ls ./*.png 2>/dev/null || true
