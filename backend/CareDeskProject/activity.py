import json
import logging
import re

from adminmodule.models import ActivityLog, Staff

# (method, path after /api/, message). {0} is the id in the URL.
EVENTS = [
    ("POST", r"admin/staffs/", "Added a staff member"),
    ("PATCH", r"admin/staffs/(\d+)/", "Updated staff #{0}"),
    ("POST", r"admin/doctors/", "Added doctor details"),
    ("PATCH", r"admin/doctors/(\d+)/", "Updated doctor #{0}"),
    ("POST", r"doctor/\d+/appointments/(\d+)/prescription/", "Wrote a prescription for appointment #{0}"),
    ("PATCH", r"lab/requests/(\d+)/issue/", "Issued lab test #{0}"),
    ("POST", r"lab/results/", "Saved a lab result"),
    ("PATCH", r"lab/results/(\d+)/", "Edited lab result #{0}"),
    ("POST", r"pharmacist/medicines/", "Added a medicine"),
    ("POST", r"pharmacist/medicines/(\d+)/add-stock/", "Added stock to medicine #{0}"),
    ("POST", r"pharmacist/medicines/(\d+)/enable/", "Enabled medicine #{0}"),
    ("DELETE", r"pharmacist/medicines/(\d+)/", "Disabled medicine #{0}"),
    ("POST", r"pharmacist/prescription-medicines/(\d+)/issue/", "Issued medicine line #{0}"),
    ("PATCH", r"receptionist/appointments/(\d+)/reschedule/", "Rescheduled appointment #{0}"),
]


def describe(method, path):
    for event_method, pattern, message in EVENTS:
        match = re.fullmatch("/api/" + pattern, path)
        if method == event_method and match:
            return message.format(*match.groups())
    return f"{method} {path}"


class ActivityLogMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        is_login = request.path == "/api/login/" and request.method == "POST"
        username = ""
        if is_login:
            try:
                username = str(json.loads(request.body).get("username", ""))[:150]
            except (ValueError, AttributeError):
                pass

        response = self.get_response(request)

        try:
            self.record(request, response, is_login, username)
        except Exception:
            logging.exception("Could not write activity log")
        return response

    def record(self, request, response, is_login, username):
        ok = response.status_code < 400
        if is_login:
            staff = Staff.objects.filter(username=username).first() if ok else None
            message = "Logged in" if ok else f"Failed login for '{username}'"
            ActivityLog.objects.create(staff=staff, message=message)
            return

        if not ok or request.method not in {"POST", "PUT", "PATCH", "DELETE"}:
            return
        if not request.path.startswith("/api/") or not request.user.is_authenticated:
            return
        # receptionist services already write their own entries
        if request.path.startswith("/api/receptionist/") and "reschedule" not in request.path:
            return

        ActivityLog.objects.create(staff=request.user, message=describe(request.method, request.path))