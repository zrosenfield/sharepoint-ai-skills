"""Package Story Hub with its canonical prose skills; never include tenant state."""
import argparse
import base64
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parent.parent
REPO = ROOT.parent.parent
SKILLS = ("personalize-story", "storyline-designer", "look-designer")
SOURCE_DIRS = ("assets", "build", "docs", "forms", "install", "lists", "pages",
               "player", "seed", "site", "views")
SOURCE_FILES = (".gitignore", "CHANGELOG.md", "INSTALL.md", "README.md",
                "requirements.txt", "solution.json")


def sources():
    files = [ROOT / name for name in SOURCE_FILES]
    for name in SOURCE_DIRS:
        if name == "build":
            files.extend((ROOT / name).glob("*.py"))
            continue
        files.extend(path for path in (ROOT / name).rglob("*") if path.is_file()
                     and "__pycache__" not in path.parts
                     and path.suffix in {".md", ".py", ".json", ".html", ".css",
                                         ".js", ".png", ".jpg", ".b64"})
    for name in SKILLS:
        skill = REPO / "Skills" / name
        files.append(skill / "SKILL.md")
        files.extend((skill / "references").glob("*.md"))
    files.append(REPO / "LICENSE")
    return sorted(set(files))


def validate(files):
    for path in files:
        if not path.is_file():
            raise FileNotFoundError("missing package source: " + str(path))
    with (ROOT / "solution.json").open(encoding="utf-8") as stream:
        manifest = json.load(stream)
    selected = set(files)
    dependencies = [ROOT / item["file"] for key in ("lists", "seed")
                    for item in manifest[key]]
    dependencies += [(ROOT / item["from"]).resolve() for item in manifest["files"]]
    dependencies += [ROOT / manifest["build"]["script"]]
    dependencies += [ROOT / item["html"] for item in manifest.get("views", [])]
    missing = [str(path) for path in dependencies if not path.is_file() or path not in selected]
    if missing:
        raise ValueError("unpackaged dependencies: " + ", ".join(missing))
    for path in files:
        if path.suffix == ".b64":
            binary = path.with_suffix("")
            if not binary.is_file():
                raise ValueError("transport copy has no binary source: " + str(path))
            encoded = base64.b64decode(path.read_text(encoding="ascii").strip(), validate=True)
            if encoded != binary.read_bytes():
                raise ValueError("transport copy differs from binary source: " + str(path))


def package(output):
    files = sources()
    validate(files)
    output = output.resolve()
    if output.exists():
        raise FileExistsError("refusing to overwrite " + str(output))
    output.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(output, "x", compression=ZIP_DEFLATED) as archive:
        for path in files:
            archive.write(path, path.relative_to(REPO).as_posix())
    return len(files)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path)
    parser.add_argument("--check", action="store_true", help="validate without creating a ZIP")
    args = parser.parse_args()
    if args.check:
        files = sources()
        validate(files)
        print(f"Validated {len(files)} source files and manifest dependencies")
    elif args.output:
        count = package(args.output)
        print(f"Packaged {count} files into {args.output}")
    else:
        parser.error("supply --check or --output")


if __name__ == "__main__":
    main()
