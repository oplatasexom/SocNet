from fastapi import FastAPI

_HTTP_METHODS = {"get", "post", "put", "patch", "delete"}


def public_operations(app: FastAPI) -> dict[tuple[str, str], str | None]:
    return {
        (method.upper(), path): operation.get("operationId")
        for path, item in app.openapi()["paths"].items()
        for method, operation in item.items()
        if method in _HTTP_METHODS
    }
