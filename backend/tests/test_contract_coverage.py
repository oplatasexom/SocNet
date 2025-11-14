from fastapi import FastAPI

from socnet.api.introspection import public_operations
from tests.contract import contract_operations


def test_route_discovery_finds_the_implemented_endpoints(app: FastAPI) -> None:
    """Guards the guard: if discovery ever returns nothing, the check below
    passes vacuously — which is exactly what happened once."""
    assert ("GET", "/categories") in public_operations(app)


def test_every_route_is_declared_in_the_contract(app: FastAPI) -> None:
    """The backend must not grow endpoints the frontend has no types for:
    a new endpoint goes into openapi.json first."""
    declared = contract_operations()
    for (method, path), operation_id in public_operations(app).items():
        assert (method, path) in declared, f"{method} {path} is not in openapi.json"
        assert operation_id == declared[(method, path)], (
            f"{method} {path}: operation_id {operation_id!r} "
            f"differs from the contract's {declared[(method, path)]!r}"
        )


def test_health_probes_stay_out_of_the_public_schema(app: FastAPI) -> None:
    assert not [path for _, path in public_operations(app) if path.startswith("/health")]


def test_contract_operation_ids_are_unique() -> None:
    ids = list(contract_operations().values())
    assert len(ids) == len(set(ids))
