#!/usr/bin/env python3
"""Parse Carbon's multi-file Markdown output and create folders/files locally."""

import argparse
import re
from pathlib import Path

KNOWN_FILENAMES = {
    "package.json",
    "package-lock.json",
    "tsconfig.json",
    "README.md",
    ".env",
    ".env.example",
    ".gitignore",
    "Dockerfile",
    "Makefile",
    "index.html",
    "LICENSE",
}

VALID_PATH_RE = re.compile(r"^[A-Za-z0-9_.\-/]+$")
FENCE_OPEN_RE = re.compile(r"^(`{3,})([^\n`]*)$")


def clean_candidate(raw: str) -> str:
    s = raw.strip().strip("`\"'*:()[]")
    s = s.replace("\\", "/")
    if s.startswith("./"):
        s = s[2:]
    return s


def looks_like_filepath(raw: str) -> str | None:
    path = clean_candidate(raw)
    if not path or " " in path or "://" in path:
        return None
    if path.startswith("/") or path.startswith("~") or path.endswith("/"):
        return None
    if ".." in Path(path).parts:
        return None
    if not VALID_PATH_RE.match(path):
        return None

    name = Path(path).name
    if name in KNOWN_FILENAMES:
        return path

    # Require a file extension containing at least one letter (avoids version numbers like 20.0.0)
    suffix = Path(path).suffix.lstrip(".")
    if suffix and len(suffix) <= 10 and any(ch.isalpha() for ch in suffix):
        # Avoid bare words with dots like "Node.js" unless inside a folder or known code ext
        if "/" in path or suffix.lower() in {
            "ts", "tsx", "js", "jsx", "mjs", "cjs", "json", "css", "scss",
            "html", "md", "yml", "yaml", "toml", "sh", "py", "sql", "env",
            "example", "svg", "txt",
        }:
            return path
    return None


def extract_path_from_line(line: str) -> str | None:
    stripped = line.strip()
    if not stripped:
        return None

    # 1. Prefer backtick-wrapped paths like: ### 1. `server/src/index.ts`
    for token in re.findall(r"`([^`]+)`", stripped):
        hit = looks_like_filepath(token)
        if hit:
            return hit

    # 2. Fallback for plain headers/labels like: ### server/src/index.ts or File: package.json
    cleaned = re.sub(r"^(?:#{1,6}\s*|\d+[.)]\s*|[-*]\s*)", "", stripped)
    cleaned = re.sub(r"^(?:file|filepath|path)\s*:\s*", "", cleaned, flags=re.IGNORECASE)
    cleaned = cleaned.strip("*_ :")
    return looks_like_filepath(cleaned)


def extract_path_from_comment(first_line: str) -> str | None:
    m = re.match(r"^\s*(?://|#|/\*|<!--)\s*(?:file:\s*)?([^\s*<>]+)", first_line, flags=re.IGNORECASE)
    if m:
        return looks_like_filepath(m.group(1))
    return None


def parse_markdown_files(markdown_text: str) -> tuple[list[tuple[str, str]], list[tuple[int, str]]]:
    files: list[tuple[str, str]] = []
    skipped: list[tuple[int, str]] = []

    in_fence = False
    fence_len = 0
    block_start_line = 0
    current_path: str | None = None
    block_lines: list[str] = []

    pending_path: str | None = None
    lines_since_path = 0

    lines = markdown_text.splitlines()

    def finalize_block() -> None:
        nonlocal current_path
        if not current_path and block_lines:
            current_path = extract_path_from_comment(block_lines[0])

        content = "\n".join(block_lines) + "\n"
        if current_path:
            files.append((current_path, content))
        else:
            preview = block_lines[0].strip()[:60] if block_lines else "(empty block)"
            skipped.append((block_start_line, preview))

    for idx, line in enumerate(lines, start=1):
        if not in_fence:
            fence_match = FENCE_OPEN_RE.match(line.strip())
            if fence_match:
                in_fence = True
                fence_len = len(fence_match.group(1))
                block_start_line = idx
                current_path = pending_path
                pending_path = None
                lines_since_path = 0
                block_lines = []
                continue

            candidate = extract_path_from_line(line)
            if candidate:
                pending_path = candidate
                lines_since_path = 0
            elif line.lstrip().startswith("#") or line.strip() in {"---", "***"}:
                pending_path = None
                lines_since_path = 0
            elif line.strip():
                lines_since_path += 1
                if lines_since_path > 3:
                    pending_path = None
        else:
            if re.match(rf"^`{{{fence_len},}}\s*$", line.strip()):
                finalize_block()
                in_fence = False
                block_lines = []
                current_path = None
            else:
                block_lines.append(line)

    # Handle an unclosed block at EOF (e.g., if the response cut off inside README.md)
    if in_fence and block_lines:
        finalize_block()

    return files, skipped


def main() -> None:
    parser = argparse.ArgumentParser(description="Unpack multi-file Markdown into folders and files.")
    parser.add_argument("input_file", nargs="?", default="raw_output.md", help="Path to raw Markdown file")
    parser.add_argument("--out", default=".", help="Output directory (default: current folder)")
    parser.add_argument("--dry-run", action="store_true", help="Preview files without writing anything")
    args = parser.parse_args()

    input_path = Path(args.input_file)
    if not input_path.exists():
        print(f"Error: Could not find '{input_path}'. Make sure it is in this folder.")
        return

    out_dir = Path(args.out).resolve()
    text = input_path.read_text(encoding="utf-8")
    files, skipped = parse_markdown_files(text)

    if not files:
        print("No file blocks were detected. Paste the first 25 lines of raw_output.md so we can adjust the header pattern.")
        return

    # If every file starts with "hablaquest/" and you are already inside a "hablaquest" folder, strip the duplicate prefix
    if out_dir.name.lower() == "hablaquest" and all(p.lower().startswith("hablaquest/") for p, _ in files):
        files = [(p.split("/", 1)[1], c) for p, c in files]
        print("Detected existing 'hablaquest' folder — stripped duplicate root prefix.\n")

    # Deduplicate while preserving the latest version of any repeated path
    deduped: dict[str, str] = {}
    for rel_path, content in files:
        deduped[rel_path] = content

    mode_label = "[DRY RUN] Would create" if args.dry_run else "Created"
    for rel_path, content in deduped.items():
        target = (out_dir / rel_path).resolve()
        if out_dir not in target.parents and target != out_dir:
            print(f"Skipped unsafe path: {rel_path}")
            continue

        if not args.dry_run:
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(content, encoding="utf-8")
        print(f"{mode_label}: {rel_path} ({len(content.splitlines())} lines)")

    print(f"\nTotal files: {len(deduped)}")
    if skipped:
        print(f"Skipped {len(skipped)} non-file code block(s) (usually the directory tree or shell commands):")
        for line_no, preview in skipped:
            print(f"  - Line {line_no}: {preview}")


if __name__ == "__main__":
    main()