#!/usr/bin/env bash
# STEP 1 - run in the TOOLS box (this needs the tools CLI, which is main-agent only).
#
# Generates one WAV per tip per language with the same voice as Zono's other
# lines, into /tmp/tips-audio/. Then run step 2 in the workspace box.
#
# Voice: the existing Zono recordings are 24 kHz mono PCM, which is what
# `tools speak` returns, so the same tool with the same voice reproduces the
# character. The default is Achird (male, friendly). Confirm the voice with
# `tools help speak` before the full run: generate one line, have Mina compare it
# with a line he already approved, then keep whichever he picks.
set -euo pipefail

VOICE="${VOICE:-Achird}"
OUT=/tmp/tips-audio
mkdir -p "$OUT"

# Delivery: warm, playful, unhurried. Measured from the existing lines, Zono
# speaks at roughly 1.5-2 words per second, so the style asks for a relaxed pace
# rather than a read-through.
STYLE_AR='زونو بيشرح لطالب في الدفعة: دافي وودود وبطيء شوية، بيتكلم بالمصري، بيفصل الجمل بفواصل طبيعية بدل ما يقرا كلمة كلمة.'
STYLE_EN='Zono explaining to a student in the cohort: warm, friendly, slightly unhurried, with natural sentence rhythm rather than a word-by-word read.'

node -e '
const fs=require("fs");
const tips=JSON.parse(fs.readFileSync("src/content/zono-tips.json","utf8"));
const slug=(t)=>t.title_en.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,60);
const rows=[];
for(const t of tips){rows.push({slug:slug(t),lang:"ar",text:t.body_ar});rows.push({slug:slug(t),lang:"en",text:t.body_en});}
fs.writeFileSync("/tmp/tips-audio/list.json",JSON.stringify(rows,null,1));
console.log("tips to generate:",rows.length);
' 2>/dev/null || echo "run the node one-liner in the workspace box first and copy /tmp/tips-audio/list.json here"

python3 - <<'PY'
import json, subprocess, sys
rows = json.load(open('/tmp/tips-audio/list.json', encoding='utf-8'))
for row in rows:
    out = f"/tmp/tips-audio/{row['slug']}-{row['lang']}.wav"
    style = STYLE_AR if row['lang'] == 'ar' else STYLE_EN
    text = row['text'].replace('\n', ' ')
    cmd = ['tools', 'speak', '--text-stdin', '--voice', row.get('voice', 'Achird'), '--instructions', style, '--json']
    result = subprocess.run(cmd, input=text, capture_output=True, text=True)
    if result.returncode != 0:
        print('FAILED', out, result.stderr[:200])
        continue
    path = json.loads(result.stdout)['audio']['file_path']
    subprocess.run(['cp', path, out], check=True)
    print('ok', out)
PY
