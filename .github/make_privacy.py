"""Makes PRIVACY.html from PRIVACY.md. Run it after changing the policy (needs: pip install markdown)."""
import re, pathlib, markdown
root = pathlib.Path(__file__).parent.parent
def slug(text, sep): return re.sub(r"[^\w\s-]", "", text).strip().lower().replace(" ", sep)
body = markdown.markdown((root / "PRIVACY.md").read_text(), extensions=["toc", "sane_lists"], extension_configs={"toc": {"slugify": slug}})
(root / "PRIVACY.html").write_text(f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>KreyolUp Privacy Policy / Règ konfidansyalite</title>
<link rel="icon" href="img/icon.png">
<link rel="stylesheet" href="style.css">
</head>
<body>
<header class="bar"><a class="logo" href="./"><img src="img/icon.png" alt="" width="44" height="44">KreyolUp</a></header>
<main class="doc">
{body}
</main>
</body>
</html>
""")
