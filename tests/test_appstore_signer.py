# SPDX-License-Identifier: AGPL-3.0-only
import plistlib
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import appstore


@pytest.mark.parametrize("leaf", [b"profile signer", b"other signer"])
def test_actual_app_signer_must_be_in_embedded_profile(tmp_path, monkeypatch, leaf):
    app = tmp_path / "Desktop.app"
    profile = app / "Contents/embedded.provisionprofile"

    def decode(*args):
        assert args == ("security", "cms", "-D", "-i", profile)
        return plistlib.dumps({"DeveloperCertificates": [b"second signer", b"profile signer"]})

    def extract(*args):
        assert args == ("codesign", "--display", f"--extract-certificates={tmp_path / 'app-cert'}", app)
        (tmp_path / "app-cert0").write_bytes(leaf)
        (tmp_path / "app-cert1").write_bytes(b"profile signer")

    monkeypatch.setattr(appstore, "output", decode)
    monkeypatch.setattr(appstore, "run", extract)
    if leaf == b"profile signer":
        appstore.verify_signing_certificate(app, tmp_path)
    else:
        with pytest.raises(ValueError, match="provisioning profile"):
            appstore.verify_signing_certificate(app, tmp_path)
