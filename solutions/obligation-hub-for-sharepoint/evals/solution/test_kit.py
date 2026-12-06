"""Offline packaging checks. Run with python evals/solution/test_kit.py from the solution folder."""
import json
import importlib.util
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from urllib.parse import unquote

HERE = Path(__file__).resolve().parent
KIT = HERE.parents[1]
REPO = KIT.parents[1]
SPEC = json.loads((KIT / "deploy" / "spec.json").read_text(encoding="utf-8"))


class KitTests(unittest.TestCase):
    def run_command(self, *args):
        result = subprocess.run(args, cwd=KIT, capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        return result

    def test_selected_asset_paths_exist(self):
        assets = [SPEC["agentAssets"][key]["source"] for key in ("siteContext", "settings")]
        assets += [f"{SPEC['agentAssets']['skillsRoot']}/{s['name']}/{f}"
                   for s in SPEC["agentAssets"]["skills"] for f in s["files"]]
        assets += [p["template"] for p in SPEC["pages"]]
        assets += [f["file"] for f in SPEC["formats"]]
        assets += [c["file"] for c in SPEC["sampleData"]["contracts"]["items"]]
        assets += [SPEC["sampleData"][key]["source"] for key in ("obligations", "runLog")]
        assets += [SPEC["site"]["logo"]["png"]]
        for asset in assets:
            with self.subTest(asset=asset):
                self.assertTrue((REPO / asset).is_file(), asset)

    def test_local_documentation_links_resolve(self):
        files = list(KIT.rglob("*.md"))
        files += list((REPO / "demos" / "obligation-hub").glob("*.md"))
        for document in files:
            text = document.read_text(encoding="utf-8")
            text = re.sub(r"```.*?```", "", text, flags=re.S)
            for target in re.findall(r"!?\[[^\]]*\]\(([^)\s]+)\)", text):
                if re.match(r"^[a-zA-Z][a-zA-Z0-9+.-]*:", target) or target.startswith("#"):
                    continue
                target = unquote(target.split("#", 1)[0])
                with self.subTest(document=document.relative_to(REPO), target=target):
                    self.assertTrue((document.parent / target).exists(), target)

    def test_embedded_specs_match(self):
        self.run_command("node", str(KIT / "deploy" / "sync-embedded-spec.js"), "--check")

    def test_snapshots_use_shipped_data_without_duplicate_runs(self):
        module_spec = importlib.util.spec_from_file_location("kit_snapshots", KIT / "deploy" / "pages-src" / "snapshots.py")
        snapshots = importlib.util.module_from_spec(module_spec)
        module_spec.loader.exec_module(snapshots)
        actual = snapshots.build()
        for name, source in (("obligations", "pre-captured-obligations.json"), ("contracts", "contracts-manifest.json"),
                             ("runlog", "run-log-seed.json")):
            expected = json.loads((KIT / "sample-data" / source).read_text(encoding="utf-8"))
            with self.subTest(snapshot=name):
                self.assertEqual(len(actual[name]["rows"]), len(expected))
        risk_index = actual["obligations"]["headers"].index("Risk")
        expected = json.loads((KIT / "sample-data" / "pre-captured-obligations.json").read_text(encoding="utf-8"))
        self.assertEqual([r[risk_index] for r in actual["obligations"]["rows"]], [r["Risk"] for r in expected])

    def test_filled_pages_pass_static_checks(self):
        site = "https://contoso.sharepoint.com/sites/obligation-test"
        with tempfile.TemporaryDirectory(prefix="obligation-kit-") as temp:
            out = Path(temp)
            discovery = [{"Id": f"{i:08x}-1111-4111-8111-111111111111", "Title": entry["title"],
                          "ServerRelativeUrl": "/sites/obligation-test/" + entry["url"]}
                         for i, entry in enumerate(SPEC["lists"], 1)]
            lists = out / "lists.json"
            lists.write_text(json.dumps(discovery), encoding="utf-8")
            self.run_command(sys.executable, str(KIT / "deploy" / "cowork" / "fill_pages.py"),
                             "--site-url", site, "--lists", str(lists), "--out", str(out))
            self.run_command(sys.executable, str(HERE / "check_pages.py"), str(out / "pages"),
                             "--site-url", site, "--require-node", "--strict")


if __name__ == "__main__":
    unittest.main()
