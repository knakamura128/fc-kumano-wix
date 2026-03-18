#!/usr/bin/env python3
"""Publish match results JSON to Wix via an HTTP function endpoint."""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path
from typing import Dict


SCRIPT_DIR = Path(__file__).resolve().parent
ROOT_DIR = SCRIPT_DIR.parent
DEFAULT_SOURCE = ROOT_DIR / "FC熊野試合結果2026.xlsx"
DEFAULT_OUTPUT = ROOT_DIR / "generated" / "match-results-2026.json"
DEFAULT_ENV_FILE = ROOT_DIR / "wix-publish.env"


def load_env_file(path: Path) -> Dict[str, str]:
    values: Dict[str, str] = {}
    if not path.exists():
        return values

    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        values[key.strip()] = value.strip().strip('"').strip("'")
    return values


def run_builder(source: Path, season: int, output: Path) -> None:
    subprocess.run(
        [
            sys.executable,
            str(SCRIPT_DIR / "build_match_results.py"),
            str(source),
            "--season",
            str(season),
            "--output",
            str(output),
        ],
        check=True,
    )


def post_payload(endpoint: str, api_token: str, payload_path: Path) -> Dict[str, object]:
    payload = payload_path.read_bytes()
    request = urllib.request.Request(
        endpoint,
        data=payload,
        method="POST",
        headers={
            "Content-Type": "application/json; charset=utf-8",
            "Authorization": f"Bearer {api_token}",
        },
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        body = response.read().decode("utf-8")
        return json.loads(body or "{}")


def build_candidate_endpoints(site_url: str) -> list[str]:
    base = site_url.rstrip("/")
    return [
        f"{base}/_functions/updateMatchResults",
        f"{base}/_functions-dev/updateMatchResults",
    ]


def main() -> None:
    parser = argparse.ArgumentParser(description="Build match-results JSON and publish it to Wix.")
    parser.add_argument("--env-file", default=str(DEFAULT_ENV_FILE), help="Path to wix-publish.env")
    parser.add_argument("--source", help="Path to the source Excel workbook")
    parser.add_argument("--output", default=str(DEFAULT_OUTPUT), help="Path to write the JSON payload")
    parser.add_argument("--season", type=int, help="Season year")
    parser.add_argument("--site-url", help="Published site URL, e.g. https://www.fc-kumano.com")
    parser.add_argument("--api-token", help="Bearer token used by the Wix HTTP function")
    parser.add_argument("--build-only", action="store_true", help="Only build JSON, do not POST to Wix")
    args = parser.parse_args()

    env_values = load_env_file(Path(args.env_file).expanduser())
    source = Path(args.source or env_values.get("SOURCE_XLSX") or DEFAULT_SOURCE).expanduser().resolve()
    output = Path(args.output or env_values.get("OUTPUT_JSON") or DEFAULT_OUTPUT).expanduser().resolve()
    season = args.season or int(env_values.get("SEASON", "2026"))
    site_url = args.site_url or env_values.get("WIX_SITE_URL", "")
    api_token = args.api_token or env_values.get("WIX_API_TOKEN", "")

    run_builder(source=source, season=season, output=output)

    if args.build_only:
        print("Build finished. Skipped Wix publish because --build-only was set.")
        return

    if not site_url or not api_token:
        print("Build finished. Skipped Wix publish because WIX_SITE_URL or WIX_API_TOKEN is missing.")
        return

    endpoint_errors = []
    response = None

    for endpoint in build_candidate_endpoints(site_url):
        try:
            response = post_payload(endpoint=endpoint, api_token=api_token, payload_path=output)
            response["_endpoint"] = endpoint
            break
        except urllib.error.HTTPError as error:
            detail = error.read().decode("utf-8", errors="replace")
            endpoint_errors.append((endpoint, error.code, detail))
        except urllib.error.URLError as error:
            endpoint_errors.append((endpoint, "URL", str(error)))

    if response is None:
        lines = ["Wix publish failed on all candidate endpoints:"]
        for endpoint, code, detail in endpoint_errors:
            lines.append(f"- {endpoint} -> {code} {detail}".rstrip())
        lines.append("Check that http-functions.js is deployed, the site is published, and the function name is post_updateMatchResults.")
        raise SystemExit("\n".join(lines))

    print(json.dumps(response, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
