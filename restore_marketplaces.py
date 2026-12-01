import os, json, shutil

PLUGINS_DIR = r'C:\Users\Administrator\.codex\.tmp\plugins\plugins'
MP_FILE = r'C:\Users\Administrator\.codex\.tmp\plugins\.agents\plugins\marketplace.json'

MERGE_SOURCES = [
    ('echobird-gstack', r'C:\Users\Administrator\.codex\.tmp\marketplaces\echobird-gstack\plugins'),
    ('echobird-superpowers', r'C:\Users\Administrator\.codex\.tmp\marketplaces\echobird-superpowers\plugins'),
]

print('Restoring echobird markets into Codex Plugins...')

copied = []
for label, src_dir in MERGE_SOURCES:
    if not os.path.exists(src_dir):
        print(f'  SKIP {label}: directory not found')
        continue
    for name in sorted(os.listdir(src_dir)):
        dst = os.path.join(PLUGINS_DIR, name)
        if not os.path.exists(dst):
            src = os.path.join(src_dir, name)
            if os.path.isdir(src):
                shutil.copytree(src, dst)
            else:
                shutil.copy2(src, dst)
            copied.append(name + '@' + label)

print(f'  Copied {len(copied)} new plugin directories')

with open(MP_FILE, 'r', encoding='utf-8') as f:
    data = json.load(f)

existing_names = set(p['name'] for p in data.get('plugins', []))
new_plugins = []
for entry in copied:
    pname = entry.split('@')[0]
    if pname not in existing_names:
        pjson = os.path.join(PLUGINS_DIR, pname, '.codex-plugin', 'plugin.json')
        meta = {}
        if os.path.exists(pjson):
            with open(pjson, 'r', encoding='utf-8') as pf:
                meta = json.load(pf)
        new_plugins.append({
            'name': pname,
            'source': {'source': 'local', 'path': './plugins/' + pname},
            'policy': {'installation': 'AVAILABLE', 'authentication': 'ON_INSTALL'},
            'category': meta.get('category', 'Productivity'),
            'displayName': meta.get('displayName', pname),
        })
        existing_names.add(pname)

if new_plugins:
    data['plugins'].extend(new_plugins)
    data['interface']['displayName'] = 'Codex Plugins (echobird-cn + echobird-gstack + echobird-superpowers)'

with open(MP_FILE, 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print(f'  Added {len(new_plugins)} plugins to marketplace.json')
print(f'  Total plugins now: {len(data.get("plugins", []))}')
print('Done! Restart Codex to see changes.')
