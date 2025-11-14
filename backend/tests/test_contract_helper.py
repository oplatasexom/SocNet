import pytest
from httpx import Response

from tests.contract import assert_matches_contract


def test_valid_response_passes() -> None:
    body = [{"id": "1", "slug": "telegram", "title": "Telegram", "productCount": 3}]
    assert_matches_contract(Response(200, json=body), "GET", "/categories")


def test_missing_required_field_fails() -> None:
    body = [{"id": "1", "title": "Telegram"}]
    with pytest.raises(AssertionError, match="'slug' is a required property"):
        assert_matches_contract(Response(200, json=body), "GET", "/categories")


def test_wrong_type_in_nested_ref_fails() -> None:
    body = [{"id": "1", "slug": "t", "title": "T", "rules": {"minWarrantyHours": "12"}}]
    with pytest.raises(AssertionError, match="rules/minWarrantyHours"):
        assert_matches_contract(Response(200, json=body), "GET", "/categories")


def test_undeclared_status_fails() -> None:
    with pytest.raises(AssertionError, match="does not declare"):
        assert_matches_contract(Response(418, json={}), "GET", "/categories")


def test_error_response_resolves_through_components() -> None:
    # /auth/login declares 401 as a $ref to components/responses/Error
    assert_matches_contract(Response(401, json={"message": "nope"}), "POST", "/auth/login")
    with pytest.raises(AssertionError, match="'message' is a required property"):
        assert_matches_contract(Response(401, json={"detail": "nope"}), "POST", "/auth/login")
