"""Monta o One Block Supremo.mcworld a partir de BP/, RP/ e world_template/level.dat."""
import io, json, os, random, shutil, struct, time, zipfile
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "One Block Supremo.mcworld")
WORLD_NAME = "§b§lOne Block §6Supremo"

# ------------------------------------------------------------ NBT (little endian, Bedrock)
def r_str(b, o):
    n = struct.unpack_from("<H", b, o)[0]; o += 2
    return b[o:o + n].decode("utf-8", "replace"), o + n

def r_payload(t, b, o):
    if t == 1: return struct.unpack_from("<b", b, o)[0], o + 1
    if t == 2: return struct.unpack_from("<h", b, o)[0], o + 2
    if t == 3: return struct.unpack_from("<i", b, o)[0], o + 4
    if t == 4: return struct.unpack_from("<q", b, o)[0], o + 8
    if t == 5: return struct.unpack_from("<f", b, o)[0], o + 4
    if t == 6: return struct.unpack_from("<d", b, o)[0], o + 8
    if t == 7:
        n = struct.unpack_from("<i", b, o)[0]; o += 4
        return b[o:o + n], o + n
    if t == 8: return r_str(b, o)
    if t == 9:
        et = b[o]; n = struct.unpack_from("<i", b, o + 1)[0]; o += 5
        items = []
        for _ in range(n):
            v, o = r_payload(et, b, o); items.append(v)
        return (et, items), o
    if t == 10:
        d = []
        while True:
            tt = b[o]; o += 1
            if tt == 0: break
            name, o = r_str(b, o)
            v, o = r_payload(tt, b, o)
            d.append([tt, name, v])
        return d, o
    if t == 11:
        n = struct.unpack_from("<i", b, o)[0]; o += 4
        return list(struct.unpack_from(f"<{n}i", b, o)), o + 4 * n
    if t == 12:
        n = struct.unpack_from("<i", b, o)[0]; o += 4
        return list(struct.unpack_from(f"<{n}q", b, o)), o + 8 * n
    raise ValueError(f"tag {t}")

def w_str(s):
    e = s.encode("utf-8"); return struct.pack("<H", len(e)) + e

def w_payload(t, v):
    if t == 1: return struct.pack("<b", v)
    if t == 2: return struct.pack("<h", v)
    if t == 3: return struct.pack("<i", v)
    if t == 4: return struct.pack("<q", v)
    if t == 5: return struct.pack("<f", v)
    if t == 6: return struct.pack("<d", v)
    if t == 7: return struct.pack("<i", len(v)) + v
    if t == 8: return w_str(v)
    if t == 9:
        et, items = v
        return bytes([et]) + struct.pack("<i", len(items)) + b"".join(w_payload(et, x) for x in items)
    if t == 10:
        return b"".join(bytes([tt]) + w_str(n) + w_payload(tt, x) for tt, n, x in v) + b"\x00"
    if t == 11: return struct.pack("<i", len(v)) + struct.pack(f"<{len(v)}i", *v)
    if t == 12: return struct.pack("<i", len(v)) + struct.pack(f"<{len(v)}q", *v)
    raise ValueError(t)

def edit_level_dat(src):
    raw = open(src, "rb").read()
    version = struct.unpack_from("<i", raw, 0)[0]
    body = raw[8:]
    assert body[0] == 10
    name, o = r_str(body, 1)
    root, _ = r_payload(10, body, o)
    wanted = {
        "LevelName": WORLD_NAME, "SpawnX": 0, "SpawnY": 64, "SpawnZ": 0,
        "GameType": 0, "Difficulty": 2, "RandomSeed": random.getrandbits(63),
        "LastPlayed": int(time.time()), "showcoordinates": 1, "commandblockoutput": 0,
        "spawnMobs": 1, "bonusChestEnabled": 0, "bonusChestSpawned": 0,
        "MultiplayerGame": 1, "MultiplayerGameIntent": 1, "LANBroadcast": 1, "LANBroadcastIntent": 1,
        "ForceGameType": 0, "IsHardcore": 0, "PlayerHasDied": 0,
        "keepinventory": 0, "spawnradius": 0,
        # void de verdade: uma única camada de ar (sem pedra/bedrock embaixo)
        "FlatWorldLayers": '{"biome_id":1,"block_layers":[{"block_name":"minecraft:air","count":1}],"encoding_version":6,"structure_options":null,"world_version":"version.post_1_18"}\n',
    }
    seen = set()
    for tag in root:
        if tag[1] in wanted:
            tag[2] = wanted[tag[1]]; seen.add(tag[1])
    missing = set(wanted) - seen
    if missing: print("aviso: tags não encontradas em level.dat:", missing)
    nb = b"\x0a" + w_str(name) + w_payload(10, root)
    return struct.pack("<ii", version, len(nb)) + nb

def show_level_dat(src):
    raw = open(src, "rb").read(); body = raw[8:]
    name, o = r_str(body, 1); root, _ = r_payload(10, body, o)
    for t, n, v in root:
        if t != 10 and t != 9: print(f"  {n} = {v!r}"[:120])

# ------------------------------------------------------------ texturas
TIER_COLORS = {
    "wooden": [(184, 148, 95), (150, 116, 65), (104, 78, 40)],
    "stone": [(170, 170, 170), (127, 127, 127), (85, 85, 85)],
    "iron": [(255, 255, 255), (216, 216, 216), (150, 150, 150)],
    "diamond": [(209, 250, 243), (74, 237, 217), (32, 153, 140)],
    "netherite": [(120, 105, 115), (77, 67, 75), (49, 41, 47)],
}
# desenho mais simples e legível: picareta + lâmina de machado + ponta de pá
SPRITE = [
    "................",
    "....CBBBBBC.....",
    "...CBAAAAABC....",
    "..CB..CHC..BC...",
    "..B..CAHAC..B...",
    ".....BAHAB......",
    "......CHC.......",
    ".......H........",
    "......H.........",
    ".....H..........",
    "....H...........",
    "...H............",
    "..H.............",
    ".H..............",
    "H...............",
    "................",
]

def make_texture(tier, path):
    light, mid, dark = TIER_COLORS[tier]
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    px = img.load()
    for y, row in enumerate(SPRITE):
        for x, ch in enumerate(row):
            c = {"A": light, "B": mid, "C": dark, "H": (110, 78, 45)}.get(ch)
            if c: px[x, y] = c + (255,)
    img.save(path)

BOOK_SPRITE = [
    "................",
    "..CCCCCCCCCCC...",
    ".CAAAAAAAAAAAC..",
    ".CABBBBBBBBBAWC.",
    ".CABBGGGGGBBAWC.",
    ".CABBGBBBGBBAWC.",
    ".CABBGGGGGBBAWC.",
    ".CABBBBBBBBBAWC.",
    ".CABBBGGGBBBAWC.",
    ".CABBBBBBBBBAWC.",
    ".CABBBBBBBBBAWC.",
    ".CABBBBBBBBBAWC.",
    ".CAAAAAAAAAAAWC.",
    "..CWWWWWWWWWWWC.",
    "...CCCCCCCCCCC..",
    "................",
]
BAG_SPRITE = [
    "................",
    "......DDDD......",
    ".....D.GG.D.....",
    "......DGGD......",
    ".....CBBBBC.....",
    "....CBAAAABC....",
    "...CBAAAAAABC...",
    "..CBAAAAAAAABC..",
    "..CBAAAAAAAABC..",
    ".CBAAAAAAAAAABC.",
    ".CBAAAAAAAAAABC.",
    ".CBBAAAAAAAABBC.",
    ".CBBBAAAAAABBBC.",
    "..CBBBBBBBBBBC..",
    "...CCCCCCCCCC...",
    "................",
]
BAG_COLORS = {"comum": ((196, 160, 110), (150, 112, 70), (90, 62, 36)),
              "rara": ((110, 160, 235), (60, 105, 200), (30, 55, 120)),
              "epica": ((205, 120, 235), (150, 65, 190), (80, 30, 110))}

def draw(sprite, pal, path):
    img = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    px = img.load()
    for y, row in enumerate(sprite):
        for x, ch in enumerate(row):
            c = pal.get(ch)
            if c: px[x, y] = c + (255,)
    img.save(path)

def make_icon(path):
    img = Image.new("RGBA", (128, 128), (20, 24, 40, 255))
    d = ImageDraw.Draw(img)
    d.rectangle([34, 30, 94, 54], fill=(93, 160, 60))      # grama
    d.rectangle([34, 54, 94, 98], fill=(121, 85, 58))      # terra
    d.rectangle([34, 30, 94, 98], outline=(0, 0, 0), width=2)
    for x in range(40, 94, 12): d.rectangle([x, 54, x + 5, 60], fill=(93, 160, 60))
    d.text((30, 104), "SUPREMO", fill=(255, 196, 40))
    img.save(path)

# ------------------------------------------------------------ montagem
def main():
    tex_dir = os.path.join(ROOT, "RP", "textures", "items")
    os.makedirs(tex_dir, exist_ok=True)
    for t in TIER_COLORS: make_texture(t, os.path.join(tex_dir, f"aiot_{t}.png"))
    draw(BOOK_SPRITE, {"A": (150, 70, 40), "B": (120, 50, 28), "C": (60, 25, 12), "G": (240, 190, 50), "W": (235, 225, 200)},
         os.path.join(tex_dir, "quest_book.png"))
    for k, (a, b, c) in BAG_COLORS.items():
        draw(BAG_SPRITE, {"A": a, "B": b, "C": c, "D": (70, 50, 30), "G": (240, 190, 50)}, os.path.join(tex_dir, f"bag_{k}.png"))
    make_icon(os.path.join(ROOT, "BP", "pack_icon.png"))
    make_icon(os.path.join(ROOT, "RP", "pack_icon.png"))

    bp = json.load(open(os.path.join(ROOT, "BP", "manifest.json"), encoding="utf-8"))
    rp = json.load(open(os.path.join(ROOT, "RP", "manifest.json"), encoding="utf-8"))
    level = edit_level_dat(os.path.join(ROOT, "world_template", "level.dat"))

    if os.path.exists(OUT): os.remove(OUT)
    with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("level.dat", level)
        z.writestr("levelname.txt", WORLD_NAME)
        z.writestr("world_behavior_packs.json", json.dumps([{"pack_id": bp["header"]["uuid"], "version": bp["header"]["version"]}], indent=2))
        z.writestr("world_resource_packs.json", json.dumps([{"pack_id": rp["header"]["uuid"], "version": rp["header"]["version"]}], indent=2))
        icon = Image.open(os.path.join(ROOT, "BP", "pack_icon.png")).convert("RGB")
        buf = io.BytesIO(); icon.save(buf, "JPEG"); z.writestr("world_icon.jpeg", buf.getvalue())
        for folder, dest in (("BP", "behavior_packs/one_block_supremo_bp"), ("RP", "resource_packs/one_block_supremo_rp")):
            for dp, _, files in os.walk(os.path.join(ROOT, folder)):
                for f in files:
                    full = os.path.join(dp, f)
                    rel = os.path.relpath(full, os.path.join(ROOT, folder)).replace(os.sep, "/")
                    z.write(full, f"{dest}/{rel}")
    print("ok:", OUT, os.path.getsize(OUT), "bytes")

if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1 and sys.argv[1] == "show":
        show_level_dat(os.path.join(ROOT, "world_template", "level.dat"))
    else:
        main()
