"""Tiny CONZEAL API client. Python 3.8+, standard library only.

Every answer is JSON. Errors are {"error": "CODE", "message": "text"} with an HTTP status.
"""
import json
import os
import urllib.error
import urllib.request

API = os.environ.get("CONZEAL_API", "https://conzeal.xyz").rstrip("/")


class ConzealError(Exception):
    def __init__(self, status, code, message):
        super().__init__(f"{status} {code}: {message}")
        self.status = status
        self.code = code


def call(path, method="GET", body=None, headers=None):
    h = {"accept": "application/json"}
    data = None
    if body is not None:
        data = json.dumps(body).encode()
        h["content-type"] = "application/json"
    h.update(headers or {})
    req = urllib.request.Request(API + path, data=data, method=method, headers=h)
    try:
        with urllib.request.urlopen(req, timeout=30) as res:
            return json.load(res)
    except urllib.error.HTTPError as e:
        try:
            err = json.load(e)
        except ValueError:
            err = {}
        raise ConzealError(e.code, err.get("error", "HTTP"), err.get("message", e.reason)) from None
