"""Compile and exercise only the reviewed, security-hardened Activity 20 fixture."""
from pathlib import Path
import subprocess
import tempfile

root = Path(__file__).resolve().parents[1]
source = root / "src/app/courses/cisp360/originals/activity20.cpp"
tests = [
    (b"A12b3\n", True, b"6"),
    (b"9" * 24 + b"\n", True, b"216"),
    (b" \tA12b3 extra\n", True, b"6"),
    (b"abc!\n", True, b"0"),
    (b"42", True, b"6"),
    (b"", False, None),
    (b"    \n", False, None),
    (b"9" * 25 + b"\n", False, None),
    (b"9" * 10000 + b"\n", False, None),
    (b"abc\x00def\n", False, None),
    (b"\xff\n", False, None),
]

with tempfile.TemporaryDirectory(prefix="archive-input-test-") as directory:
    exe = Path(directory) / "activity20"
    subprocess.run(["g++", "-std=c++17", "-Wall", "-Wextra", "-Werror",
                    "-pedantic", str(source), "-o", str(exe)], check=True, timeout=30)
    for index, (payload, success, result) in enumerate(tests, 1):
        run = subprocess.run([str(exe)], input=payload, capture_output=True, timeout=5)
        if success:
            assert run.returncode == 0 and not run.stderr and run.stdout.endswith(result), index
        else:
            assert run.returncode != 0 and b"Error:" in run.stderr, index
    print(f"C++ native compile and {len(tests)} bounded-input cases passed.")
