import json
from functools import cache
from pathlib import Path
from typing import Any

from httpx import Response
from jsonschema import Draft202012Validator
from referencing import Registry, Resource
from referencing.jsonschema import DRAFT202012

CONTRACT_PATH = Path(__file__).resolve().parents[2] / "openapi.json"
_URI = "urn:socnet:openapi"
HTTP_METHODS = {"get", "post", "put", "patch", "delete"}


@cache
def contract() -> dict[str, Any]:
    document: dict[str, Any] = json.loads(CONTRACT_PATH.read_text(encoding="utf-8"))
    return document


@cache
def _registry() -> Registry[Any]:
    resource: Resource[Any] = Resource.from_contents(contract(), default_specification=DRAFT202012)
    registry: Registry[Any] = Registry().with_resource(_URI, resource)
    return registry


def contract_operations() -> dict[tuple[str, str], str]:
    """`(METHOD, path) -> operationId` for everything the contract defines."""
    return {
        (method.upper(), path): operation["operationId"]
        for path, item in contract()["paths"].items()
        for method, operation in item.items()
        if method in HTTP_METHODS
    }


def _escape(token: str) -> str:
    """JSON Pointer escaping (RFC 6901)."""
    return token.replace("~", "~0").replace("/", "~1")


def _response_schema_pointer(method: str, path: str, status: int) -> str | None:
    responses = contract()["paths"][path][method.lower()]["responses"]
    key = str(status) if str(status) in responses else "default"
    assert key in responses, (
        f"{method} {path} returned {status}, which the contract does not declare "
        f"(declared: {sorted(responses)})"
    )
    pointer = f"/paths/{_escape(path)}/{method.lower()}/responses/{key}"
    response = responses[key]
    if "$ref" in response:  # e.g. #/components/responses/Error
        pointer = response["$ref"].removeprefix("#")
        name = pointer.rsplit("/", 1)[-1]
        response = contract()["components"]["responses"][name]
    if "content" not in response:
        return None  # e.g. 204 No Content
    return f"{pointer}/content/application~1json/schema"


def assert_matches_contract(response: Response, method: str, path: str) -> None:
    """`path` is the contract's templated path, e.g. `/products/{id}`."""
    pointer = _response_schema_pointer(method, path, response.status_code)
    if pointer is None:
        assert not response.content, f"{method} {path}: contract declares no body"
        return
    validator = Draft202012Validator({"$ref": f"{_URI}#{pointer}"}, registry=_registry())
    errors = sorted(validator.iter_errors(response.json()), key=lambda e: list(e.absolute_path))
    assert not errors, f"{method} {path} violates the contract:\n" + "\n".join(
        f"  at /{'/'.join(map(str, e.absolute_path))}: {e.message}" for e in errors
    )
