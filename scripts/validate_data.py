"""Static integrity checks for the parasitology knowledge base."""
from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "src" / "data"
files = ["nematodes.ts", "cestodes.ts", "trematodes.ts", "protozoa.ts", "arthropods.ts"]
all_text = ""
ids: list[str] = []
for f in files:
    text = (ROOT / f).read_text(encoding="utf-8")
    all_text += "\n" + text
    for m in re.finditer(r"id: '([a-z0-9-]+)',\s*\n\s*name:", text):
        ids.append(m.group(1))

print("parasite entries:", len(ids), "| unique:", len(set(ids)))
dupes = sorted({i for i in ids if ids.count(i) > 1})
print("duplicate ids:", dupes or "none")
idset = set(ids)

similar_refs = re.findall(r"similar: \[([^\]]*)\]", all_text)
missing_similar = []
for block in similar_refs:
    for ref in re.findall(r"'([a-z0-9-]+)'", block):
        if ref not in idset:
            missing_similar.append(ref)
print("missing similar references:", sorted(set(missing_similar)) or "none")

refs = set(re.findall(r"refs: \[([^\]]*)\]", all_text).__iter__().__next__() if False else [])
all_ref_blocks = re.findall(r"refs: \[([^\]]*)\]", all_text)
source_keys = set(re.findall(r"^\s{2}([a-z]+): \{", (ROOT / "sources.ts").read_text(encoding="utf-8"), flags=re.M))
unknown_refs = []
for block in all_ref_blocks:
    for ref in re.findall(r"'([a-z]+)'", block):
        if ref not in source_keys:
            unknown_refs.append(ref)
print("unknown source keys:", sorted(set(unknown_refs)) or "none")
print("ref blocks:", len(all_ref_blocks), "of", len(ids), "entries")

# Check required fields on every entry
required = ["name", "latin", "en", "category", "hosts", "risk", "zoonotic", "summary", "sites", "transmission", "symptoms", "diagnosis", "morphology", "treatment", "prevention", "followUp", "keyPoints", "refs", "similar", "priority"]
missing_fields = []
for f in files:
    text = (ROOT / f).read_text(encoding="utf-8")
    blocks = re.split(r"\n  \{\n    id: '", text)[1:]
    for b in blocks:
        pid = b.split("'", 1)[0]
        for field in required:
            if not re.search(rf"\n    {field}:", "\n    " + b):
                missing_fields.append((pid, field))
print("missing required fields:", missing_fields or "none")

# Drug options referenced by entries must exist in DRUGS
drugs_text = (ROOT / "drugs.ts").read_text(encoding="utf-8")
drug_keys = set(re.findall(r"^\s{2}([a-zA-Z0-9]+): \{", drugs_text, flags=re.M))
used_drugs = set(re.findall(r"DRUGS\.([a-zA-Z0-9]+)", all_text))
print("drug options:", len(drug_keys), "| used:", len(used_drugs), "| undefined:", sorted(used_drugs - drug_keys) or "none")
print("unused drug options:", sorted(drug_keys - used_drugs) or "none")
