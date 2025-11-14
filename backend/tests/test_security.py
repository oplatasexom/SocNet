from socnet.security.passwords import hash_password, needs_rehash, verify_password


def test_password_round_trip() -> None:
    hashed = hash_password("correct horse")

    assert hashed.startswith("$argon2id$")
    assert verify_password(hashed, "correct horse")
    assert not verify_password(hashed, "wrong horse")
    assert not needs_rehash(hashed)


def test_same_password_hashes_differently() -> None:
    assert hash_password("secret") != hash_password("secret")


def test_garbage_hash_does_not_verify() -> None:
    assert not verify_password("not-a-hash", "secret")
