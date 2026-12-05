"""Combine complete list read-backs into the snapshot used by the page builder."""
import argparse
import json
from pathlib import Path

LISTS = ("storylines", "scenes", "customers", "changes", "looks", "packs")
SYS = {
    "FileLeafRef", "FileRef", "FSObjType", "spItemUrl", "fileName", "filePath",
    "uniqueId", "isListItem", "ProgId", "UniqueId", "File_x0020_Type",
}


def rows(path):
    with open(path, encoding="utf-8") as stream:
        record = json.load(stream)
    if not isinstance(record, dict):
        raise ValueError(f"{path}: expected a read-back object")
    if record.get("complete") is not True:
        raise ValueError(f"{path}: confirm all pages were collected with complete: true")
    result = record
    envelopes = [record]
    while isinstance(result.get("result"), dict):
        result = result["result"]
        envelopes.append(result)
    envelopes.append(result.get("data", {}))
    for envelope in envelopes:
        if not isinstance(envelope, dict):
            raise ValueError(f"{path}: expected a read-back data object")
        if envelope.get("error") or envelope.get("success") is False:
            raise ValueError(f"{path}: failed read-back: {envelope}")
        if isinstance(envelope.get("statusCode"), int) and envelope["statusCode"] >= 400:
            raise ValueError(f"{path}: failed read-back status {envelope['statusCode']}")
        if any(envelope.get(key) for key in
               ("@odata.nextLink", "nextLink", "nextPageToken", "hasMore")):
            raise ValueError(f"{path}: unresolved pagination")
    items = result.get("data", {}).get("items")
    if not isinstance(items, list) or any(not isinstance(item, dict) for item in items):
        raise ValueError(f"{path}: expected data.items containing row objects")
    return [{key: value for key, value in item.items()
             if key not in SYS and value not in (None, "")} for item in items]


def snap(directory):
    root = Path(directory)
    return {key: rows(root / f"live_{key}.json") for key in LISTS}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    snapshot = snap(args.directory)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with args.output.open("w", encoding="utf-8") as stream:
        json.dump(snapshot, stream, ensure_ascii=False, indent=2)
    print({key: len(value) for key, value in snapshot.items()})


if __name__ == "__main__":
    main()
