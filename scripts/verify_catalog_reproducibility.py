#!/usr/bin/env python3
"""Verify that the complete food catalog generator is byte-for-byte reproducible.

Both runs publish only into isolated temporary directories; committed production
catalog files are never modified by this check.
"""
import hashlib
import os
import re
import shutil
import tempfile

import build_full_catalog
from build_full_catalog import GENERATOR_SCRIPTS, run_generators


def sha256(path: str) -> str:
    digest = hashlib.sha256()
    with open(path, "rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()



def verify_transactional_rollback() -> None:
    """Prove failed publication restores prior files and preserves backups if restore fails."""
    filenames = ["starches.ts", "fruits.ts"]
    with tempfile.TemporaryDirectory(prefix="ncp_catalog_rollback_") as root:
        stage = os.path.join(root, "stage")
        data = os.path.join(root, "data")
        os.makedirs(stage)
        os.makedirs(data)
        for filename in filenames:
            with open(os.path.join(stage, filename), "w", encoding="utf-8") as stream:
                stream.write("new catalog")
            with open(os.path.join(data, filename), "w", encoding="utf-8") as stream:
                stream.write("original catalog")

        try:
            build_full_catalog.publish_catalog_transaction(stage, data, filenames, simulate_fail_after=1)
        except RuntimeError as error:
            assert "Simulated transactional publish failure" in str(error)
        else:
            raise AssertionError("Expected simulated publication failure.")

        for filename in filenames:
            with open(os.path.join(data, filename), "r", encoding="utf-8") as stream:
                assert stream.read() == "original catalog", f"{filename} was not restored"
        assert sorted(os.listdir(data)) == sorted(filenames), "Temporary publication files were not cleaned up"

    with tempfile.TemporaryDirectory(prefix="ncp_catalog_rollback_failure_") as root:
        stage = os.path.join(root, "stage")
        data = os.path.join(root, "data")
        os.makedirs(stage)
        os.makedirs(data)
        for filename in filenames:
            with open(os.path.join(stage, filename), "w", encoding="utf-8") as stream:
                stream.write("new catalog")
            with open(os.path.join(data, filename), "w", encoding="utf-8") as stream:
                stream.write("original catalog")

        original_copy2 = shutil.copy2
        copy_calls = 0

        def fail_first_restore(source: str, destination: str):
            nonlocal copy_calls
            copy_calls += 1
            if copy_calls == 3:
                raise OSError("simulated restore failure")
            return original_copy2(source, destination)

        shutil.copy2 = fail_first_restore
        backup_path = None
        try:
            try:
                build_full_catalog.publish_catalog_transaction(stage, data, filenames, simulate_fail_after=1)
            except RuntimeError as error:
                match = re.search(r"backup preserved at (.+)$", str(error))
                assert match, f"Backup preservation path missing from error: {error}"
                backup_path = match.group(1)
                assert os.path.isdir(backup_path), "Recovery backup was deleted after incomplete rollback"
            else:
                raise AssertionError("Expected incomplete rollback to raise.")
        finally:
            shutil.copy2 = original_copy2
            if backup_path and os.path.isdir(backup_path):
                shutil.rmtree(backup_path, ignore_errors=True)

def main() -> None:
    verify_transactional_rollback()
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
                "Food catalog generation is not reproducible:\n  - "
                + "\n  - ".join(differences)
            )

    print("Food catalog safety: PASSED (rollback recovery + 8/8 modules byte-for-byte reproducible)")


if __name__ == "__main__":
    main()
