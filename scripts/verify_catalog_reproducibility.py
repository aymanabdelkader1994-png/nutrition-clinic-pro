#!/usr/bin/env python3
"""Verify that the complete food catalog generator is byte-for-byte reproducible.

Both runs publish only into isolated temporary directories; committed production
catalog files are never modified by this check.
"""
import hashlib
import os
import tempfile

from build_full_catalog import GENERATOR_SCRIPTS, run_generators


def sha256(path: str) -> str:
    digest = hashlib.sha256()
    with open(path, "rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def main() -> None:
    output_files = [entry[2] for entry in GENERATOR_SCRIPTS]
    with tempfile.TemporaryDirectory(prefix="ncp_catalog_repro_") as root:
        first_dir = os.path.join(root, "first")
        second_dir = os.path.join(root, "second")
        run_generators(data_dir=first_dir)
        run_generators(data_dir=second_dir)

        differences = []
        for filename in output_files:
            first_path = os.path.join(first_dir, filename)
            second_path = os.path.join(second_dir, filename)
            if not os.path.isfile(first_path) or not os.path.isfile(second_path):
                differences.append(f"{filename}: generated output missing")
                continue
            if sha256(first_path) != sha256(second_path):
                differences.append(f"{filename}: output differs between isolated runs")

        if differences:
            raise SystemExit(
                "Food catalog generation is not reproducible:\\n  - "
                + "\\n  - ".join(differences)
            )

    print("Food catalog reproducibility: PASSED (8/8 modules byte-for-byte identical)")


if __name__ == "__main__":
    main()
