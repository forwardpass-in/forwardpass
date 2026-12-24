#!/usr/bin/env python3
"""
TEMPORARY Realtime Database audit & cleanup script for ForwardPass.
Lives in data/ (already gitignored and excluded from GitHub Pages). Delete after use.

Usage (dry run by default — writes NOTHING unless --apply is passed):
  1) Offline audit of a Firebase Console JSON export:
       python3 data/cleanup_rtdb.py --export data/backup.json

  2) Live audit using an admin Firebase ID token:
       FIREBASE_ID_TOKEN=<token> python3 data/cleanup_rtdb.py

  3) Live cleanup (deletes orphaned/invalid nodes atomically after confirmation):
       FIREBASE_ID_TOKEN=<token> python3 data/cleanup_rtdb.py --apply
"""
import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.request

DEFAULT_DB_URL = "https://forwardpass-prod-default-rtdb.asia-southeast1.firebasedatabase.app"
VALID_REQ_TYPES = {"resources", "courses", "code_workspace", "workshops", "cohorts"}
VALID_LOC_KEY_RE = re.compile(r"^[a-z0-9_]{1,80}$")
VALID_UNAME_RE = re.compile(r"^[A-Za-z0-9_-]{2,30}$")
URL_RE = re.compile(r"^https?://.+", re.IGNORECASE)


def fetch_json(url):
    req = urllib.request.Request(url, method="GET")
    with urllib.request.urlopen(req) as resp:
        return json.loads(resp.read().decode("utf-8")) or {}


def patch_json(url, payload):
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        headers={"Content-Type": "application/json"},
        method="PATCH",
    )
    with urllib.request.urlopen(req) as resp:
        return json.loads(resp.read().decode("utf-8"))


def audit_db(db):
    users = db.get("users") or {}
    usernames = db.get("usernames") or {}
    scores = db.get("scores") or {}
    quiz_states = db.get("quiz_states") or {}
    profiles = db.get("profiles") or {}
    favourites = db.get("favourites") or {}
    requests = db.get("requests") or {}
    classrooms = db.get("classrooms") or {}
    profile_locations = db.get("profile_locations") or {}
    configs = db.get("configs") or {}

    if not users:
        raise RuntimeError("SAFETY ABORT: 'users' node is missing or empty.")

    deletes = {}
    warnings = []

    # 1. Two-way validation: users <-> usernames
    valid_uids = set()
    for uid, udata in users.items():
        if not isinstance(udata, dict):
            deletes[f"users/{uid}"] = None
            continue
        uname = udata.get("username")
        if uname and usernames.get(uname) == uid:
            valid_uids.add(uid)
            if not VALID_UNAME_RE.match(str(uname)):
                warnings.append(f"username format warning: users/{uid} -> '{uname}'")
        else:
            deletes[f"users/{uid}"] = None

    for uname, uid in usernames.items():
        if uid not in valid_uids:
            deletes[f"usernames/{uname}"] = None

    # 2. Orphaned scores & quiz_states
    for uid in scores:
        if uid not in valid_uids:
            deletes[f"scores/{uid}"] = None
    for uid in quiz_states:
        if uid not in valid_uids:
            deletes[f"quiz_states/{uid}"] = None

    # 3. Orphaned profiles + strict schema warnings
    for uid, prof in profiles.items():
        if uid not in valid_uids:
            deletes[f"profiles/{uid}"] = None
            continue
        if not isinstance(prof, dict):
            warnings.append(f"profile not a dict: profiles/{uid}")
            continue
        if len(str(prof.get("fullName", ""))) > 80:
            warnings.append(f"profiles/{uid}/fullName > 80 chars")
        if len(str(prof.get("description", ""))) > 1000:
            warnings.append(f"profiles/{uid}/description > 1000 chars")
        website = str(prof.get("website", "") or "")
        if website and (len(website) > 300 or not URL_RE.match(website)):
            warnings.append(f"profiles/{uid}/website invalid or > 300 chars: {website[:60]}")
        allowed_keys = {"fullName", "description", "website", "experience", "background", "city", "country", "links", "projects"}
        extra_keys = set(prof.keys()) - allowed_keys
        if extra_keys:
            warnings.append(f"profiles/{uid} has unexpected keys: {sorted(extra_keys)}")

    # 4. Orphaned favourites
    for node, by_uid in favourites.items():
        if not isinstance(by_uid, dict):
            continue
        for uid in by_uid:
            if uid not in valid_uids:
                deletes[f"favourites/{node}/{uid}"] = None

    # 5. Stale / malformed requests
    for req_id, req in requests.items():
        if not isinstance(req, dict):
            deletes[f"requests/{req_id}"] = None
            continue
        uid = req.get("uid")
        rtype = req.get("type")
        payload = req.get("payload") or {}
        if uid not in valid_uids or rtype not in VALID_REQ_TYPES or not isinstance(payload, dict) or not payload.get("title"):
            deletes[f"requests/{req_id}"] = None

    # 6. Orphaned classrooms (for deleted workshops/cohorts)
    for ctype, rooms in classrooms.items():
        if ctype not in ("workshops", "cohorts") or not isinstance(rooms, dict):
            continue
        live_events = configs.get(ctype) or {}
        for event_id in rooms:
            if str(event_id) not in live_events:
                deletes[f"classrooms/{ctype}/{event_id}"] = None

    # 7. Invalid profile_locations keys/values
    for ltype, entries in profile_locations.items():
        if ltype not in ("cities", "countries") or not isinstance(entries, dict):
            continue
        for key, val in entries.items():
            if not VALID_LOC_KEY_RE.match(str(key)) or not isinstance(val, str) or len(val) > 80:
                deletes[f"profile_locations/{ltype}/{key}"] = None

    return deletes, warnings


def main():
    parser = argparse.ArgumentParser(description="Audit and clean ForwardPass Firebase RTDB")
    parser.add_argument("--db-url", default=DEFAULT_DB_URL, help="Firebase RTDB root URL")
    parser.add_argument("--export", help="Path to local Firebase JSON export (offline dry-run)")
    parser.add_argument("--id-token", default=os.environ.get("FIREBASE_ID_TOKEN"), help="Admin Firebase Auth ID token")
    parser.add_argument("--apply", action="store_true", help="Apply deletions to live RTDB")
    args = parser.parse_args()

    if args.export:
        with open(args.export, "r", encoding="utf-8") as f:
            db = json.load(f) or {}
        if args.apply:
            print("ERROR: --apply cannot be used with --export.", file=sys.stderr)
            return 2
    else:
        if not args.id_token:
            print("ERROR: Provide --export <file.json> OR set FIREBASE_ID_TOKEN / --id-token.", file=sys.stderr)
            return 2
        url = f"{args.db_url.rstrip('/')}/.json?auth={args.id_token}"
        try:
            db = fetch_json(url)
        except urllib.error.HTTPError as e:
            print(f"HTTP {e.code} reading DB: {e.read().decode('utf-8', 'ignore')}", file=sys.stderr)
            return 1

    deletes, warnings = audit_db(db)

    print(f"=== RTDB CLEANUP REPORT ({'APPLY' if args.apply else 'DRY RUN'}) ===")
    print(f"Paths to DELETE: {len(deletes)}")
    for path in sorted(deletes):
        print(f"  DELETE  {path}")

    print(f"\nWarnings (manual review, NOT deleted): {len(warnings)}")
    for w in warnings:
        print(f"  WARN    {w}")

    if not args.apply:
        print("\nDry run complete. Re-run with --apply (and FIREBASE_ID_TOKEN) to delete listed paths.")
        return 0

    if not deletes:
        print("\nNothing to delete. Database is clean!")
        return 0

    confirm = input(f"\nType YES to permanently delete {len(deletes)} paths from {args.db_url}: ").strip()
    if confirm != "YES":
        print("Cancelled.")
        return 0

    patch_url = f"{args.db_url.rstrip('/')}/.json?auth={args.id_token}"
    patch_json(patch_url, deletes)
    print(f"Cleanup complete! Deleted {len(deletes)} paths.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
