import shutil
import subprocess
import sys
from pathlib import Path

from socnet.api.introspection import public_operations
from socnet.main import app

CONTRACT = Path(__file__).resolve().parents[2] / "openapi.json"


def implemented_operation_ids() -> list[str]:
    return sorted(op_id for op_id in public_operations(app).values() if op_id)


def main() -> int:
    if len(sys.argv) != 2:
        print(__doc__, file=sys.stderr)
        return 2
    operation_ids = implemented_operation_ids()
    if not operation_ids:
        print("No operations discovered in the application.", file=sys.stderr)
        return 1

    executable = shutil.which("schemathesis", path=str(Path(sys.executable).parent))
    executable = executable or shutil.which("schemathesis")
    if executable is None:
        print("schemathesis is not installed (run `uv sync`).", file=sys.stderr)
        return 1
    command = [executable, "run", str(CONTRACT), "--url", sys.argv[1]]
    for operation_id in operation_ids:
        command += ["--include-operation-id", operation_id]
    print("Fuzzing:", ", ".join(operation_ids), flush=True)
    # The executable is resolved locally, and arguments are passed without a shell.
    return subprocess.run(command, check=False).returncode  # noqa: S603


if __name__ == "__main__":
    sys.exit(main())
