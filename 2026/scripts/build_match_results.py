#!/usr/bin/env python3
"""Build normalized match-results JSON from the club Excel workbook.

This parser avoids external dependencies so it can run on a clean macOS setup.
"""

from __future__ import annotations

import argparse
import json
import re
import unicodedata
import zipfile
from dataclasses import dataclass
from datetime import date, datetime, timedelta
from pathlib import Path
from typing import Dict, Iterable, List, Optional
from xml.etree import ElementTree as ET

NS = {
    "main": "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
    "rel": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
}

SHEET_CATEGORY_MAP = {
    "高学年": {"key": "high", "label": "高学年"},
    "中学年": {"key": "middle", "label": "中学年"},
    "低学年": {"key": "low", "label": "低学年"},
}

EXCEL_EPOCH = date(1899, 12, 30)


@dataclass
class MatchRow:
    category_key: str
    category_label: str
    date_label: str
    date_iso: str
    match_name: str
    grade: str
    opponent: str
    score: str
    result: str
    scorer: str

    def as_dict(self) -> Dict[str, str]:
        return {
            "categoryKey": self.category_key,
            "categoryLabel": self.category_label,
            "date": self.date_label,
            "dateIso": self.date_iso,
            "matchName": self.match_name,
            "grade": self.grade,
            "opponent": self.opponent,
            "score": self.score,
            "result": self.result,
            "scorer": self.scorer,
        }


def col_to_index(ref: str) -> int:
    letters = "".join(ch for ch in ref if ch.isalpha())
    total = 0
    for ch in letters:
        total = total * 26 + (ord(ch.upper()) - 64)
    return total - 1


def load_shared_strings(zf: zipfile.ZipFile) -> List[str]:
    if "xl/sharedStrings.xml" not in zf.namelist():
        return []

    root = ET.fromstring(zf.read("xl/sharedStrings.xml"))
    values: List[str] = []

    for si in root.findall("main:si", NS):
        parts: List[str] = []
        direct = si.find("main:t", NS)
        if direct is not None and direct.text:
            parts.append(direct.text)

        for run in si.findall("main:r", NS):
            text = run.find("main:t", NS)
            if text is not None and text.text:
                parts.append(text.text)

        values.append("".join(parts))

    return values


def workbook_sheets(zf: zipfile.ZipFile) -> Iterable[tuple[str, str]]:
    workbook = ET.fromstring(zf.read("xl/workbook.xml"))
    rels = ET.fromstring(zf.read("xl/_rels/workbook.xml.rels"))
    rel_map = {rel.attrib["Id"]: rel.attrib["Target"] for rel in rels}

    for sheet in workbook.find("main:sheets", NS):
        rel_id = sheet.attrib["{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"]
        yield sheet.attrib["name"], f"xl/{rel_map[rel_id]}"


def cell_value(cell: ET.Element, shared_strings: List[str]) -> str:
    cell_type = cell.attrib.get("t")
    value = cell.find("main:v", NS)

    if value is None or value.text is None:
        return ""

    raw = value.text.strip()
    if cell_type == "s":
        return shared_strings[int(raw)]

    return raw


def excel_serial_to_date_label(serial_value: str, fallback_year: int) -> tuple[str, str]:
    if not serial_value:
        raise ValueError("empty serial")

    serial_number = int(float(serial_value))
    actual_date = EXCEL_EPOCH + timedelta(days=serial_number)
    actual_date = actual_date.replace(year=fallback_year)
    return f"{actual_date.month}/{actual_date.day}", actual_date.isoformat()


def normalize_result(value: str) -> str:
    return value.replace("〇", "◯").strip()


def clean_text(value: str) -> str:
    text = unicodedata.normalize("NFKC", value or "")
    text = re.sub(r"\s+", " ", text).strip()
    return text


def parse_sheet(
    zf: zipfile.ZipFile,
    target: str,
    season_year: int,
    category_key: str,
    category_label: str,
    shared_strings: List[str],
) -> List[MatchRow]:
    root = ET.fromstring(zf.read(target))
    rows = root.find("main:sheetData", NS)
    if rows is None:
        return []

    parsed_rows: List[MatchRow] = []
    current_date_label: Optional[str] = None
    current_date_iso: Optional[str] = None

    for row in rows.findall("main:row", NS):
        index = int(row.attrib.get("r", "0"))
        if index <= 2:
            continue

        values = [""] * 7
        for cell in row.findall("main:c", NS):
            column_index = col_to_index(cell.attrib.get("r", ""))
            if 0 <= column_index < len(values):
                values[column_index] = cell_value(cell, shared_strings)

        if not any(values[1:6]) and not values[6]:
            continue

        if values[0]:
            current_date_label, current_date_iso = excel_serial_to_date_label(values[0], season_year)
        elif not current_date_label or not current_date_iso:
            continue

        parsed_rows.append(
            MatchRow(
                category_key=category_key,
                category_label=category_label,
                date_label=current_date_label,
                date_iso=current_date_iso,
                match_name=clean_text(values[1]),
                grade=clean_text(values[2]),
                opponent=clean_text(values[3]),
                score=clean_text(values[4]),
                result=normalize_result(values[5]),
                scorer=clean_text(values[6]),
            )
        )

    parsed_rows.sort(key=lambda item: item.date_iso, reverse=True)
    return parsed_rows


def build_payload(source: Path, season_year: int) -> Dict[str, object]:
    with zipfile.ZipFile(source) as zf:
        shared_strings = load_shared_strings(zf)
        categories: Dict[str, List[Dict[str, str]]] = {"high": [], "middle": [], "low": []}

        for sheet_name, target in workbook_sheets(zf):
            category = SHEET_CATEGORY_MAP.get(sheet_name)
            if not category:
                continue

            rows = parse_sheet(
                zf=zf,
                target=target,
                season_year=season_year,
                category_key=category["key"],
                category_label=category["label"],
                shared_strings=shared_strings,
            )
            categories[category["key"]] = [row.as_dict() for row in rows]

    updated_at = datetime.now().astimezone().replace(microsecond=0).isoformat()
    total_rows = sum(len(rows) for rows in categories.values())
    return {
        "season": season_year,
        "updatedAt": updated_at,
        "totalRows": total_rows,
        "categories": categories,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Build normalized match-results JSON from an Excel workbook.")
    parser.add_argument("source", help="Path to the source .xlsx file")
    parser.add_argument("--season", type=int, default=2026, help="Season year to stamp into the output")
    parser.add_argument("--output", required=True, help="Path to write the resulting JSON payload")
    args = parser.parse_args()

    source = Path(args.source).expanduser().resolve()
    output = Path(args.output).expanduser().resolve()
    payload = build_payload(source, args.season)

    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Built {payload['totalRows']} rows from {source.name} -> {output}")


if __name__ == "__main__":
    main()
