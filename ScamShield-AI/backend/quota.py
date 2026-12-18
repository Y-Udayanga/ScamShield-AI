"""Durable AI quotas for a public checker.

Counters live in DynamoDB so every Lambda instance shares them. Items expire
through the table TTL attribute expires_at. This module does not create the
table and does not store message text, screenshots, or raw IP addresses.
"""

import hashlib
import hmac
import os
import time

AI_IP_LIMIT = 5
AI_GLOBAL_LIMIT = 25
RULES_IP_LIMIT = 40
TTL_SECONDS = 172800
DUP_SECONDS = 45


def demo_mode():
    """Password protection stays on unless DEMO_MODE is exactly 0."""
    return os.getenv("DEMO_MODE", "1") != "0"


def _number(name, default):
    try:
        value = int(os.getenv(name, str(default)))
    except ValueError:
        return default
    return value if value > 0 else default


def table_name():
    return os.getenv("QUOTA_TABLE", "").strip()


def _salt():
    return os.getenv("QUOTA_IP_SALT", "").strip()


def table_ready():
    return bool(table_name() and _salt())


def durable_ai_ready():
    """Paid public AI waits for an explicit verification flag and a real table."""
    return table_ready() and os.getenv("AI_QUOTA_VERIFIED", "0") == "1"


def _token(client):
    return hmac.new(_salt().encode(), str(client or "unknown").encode(), hashlib.sha256).hexdigest()[:32]


def _day():
    return time.strftime("%Y-%m-%d", time.gmtime())


def _expires(seconds=TTL_SECONDS):
    return int(time.time()) + seconds


def _client(dynamo):
    if dynamo is not None:
        return dynamo
    import boto3

    return boto3.client("dynamodb", region_name=os.getenv("AWS_REGION", "us-east-1"))


def _update(pk, limit):
    return {
        "Update": {
            "TableName": table_name(),
            "Key": {"pk": {"S": pk}},
            "UpdateExpression": "SET hits = if_not_exists(hits, :zero) + :one, expires_at = :exp",
            "ConditionExpression": "attribute_not_exists(hits) OR hits < :limit",
            "ExpressionAttributeValues": {
                ":zero": {"N": "0"},
                ":one": {"N": "1"},
                ":limit": {"N": str(limit)},
                ":exp": {"N": str(_expires())},
            },
        }
    }


def _cancelled(exc):
    code = getattr(exc, "response", {}).get("Error", {}).get("Code", "")
    return code in {"TransactionCanceledException", "ConditionalCheckFailedException"}


def reserve_ai(client, dynamo=None):
    """Atomically take one IP slot and one global slot. Fail closed."""
    if not durable_ai_ready():
        return "skipped"
    day = _day()
    token = _token(client)
    items = [
        _update("AI#IP#%s#%s" % (token, day), _number("AI_DAILY_IP_LIMIT", AI_IP_LIMIT)),
        _update("AI#GLOBAL#%s" % day, _number("AI_DAILY_GLOBAL_LIMIT", AI_GLOBAL_LIMIT)),
    ]
    try:
        _client(dynamo).transact_write_items(TransactItems=items)
    except Exception as exc:
        if _cancelled(exc):
            return "exhausted"
        return "unavailable"
    return "ok"


def allow_public_request(client, fingerprint, dynamo=None):
    """Daily rules cap and a short duplicate block. Missing table does not block rules."""
    if not table_ready():
        return True
    token = _token(client)
    try:
        _client(dynamo).transact_write_items(TransactItems=[_update("RULES#IP#%s#%s" % (token, _day()), _number("RULES_DAILY_IP_LIMIT", RULES_IP_LIMIT))])
    except Exception as exc:
        if _cancelled(exc):
            return False
        return True
    digest = hashlib.sha256(fingerprint).hexdigest()[:40]
    try:
        _client(dynamo).put_item(
            TableName=table_name(),
            Item={"pk": {"S": "DUP#%s#%s" % (token, digest)}, "expires_at": {"N": str(_expires(DUP_SECONDS))}},
            ConditionExpression="attribute_not_exists(pk)",
        )
    except Exception as exc:
        if _cancelled(exc):
            return False
    return True
