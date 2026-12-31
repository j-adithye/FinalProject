from rest_framework import viewsets
from.models import Staff,DoctorDetails, Appointment
from .serializers import StaffSerializer, DoctorSerializer, AppointmentSerializer
from CareDeskProject.auth import Roles
from django.utils import timezone
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import ActivityLog

# Admin module API endpoints for staff, doctor details, and today's appointments.
# These viewsets enforce the project-level role checks before exposing the data.


class StaffViewset(viewsets.ModelViewSet):
    """Manage staff records with admin-only access.

    The admin panel is expected to create, list, update, and delete employee profiles.
    """

    permission_classes = [Roles('Admin')]
    queryset = Staff.objects.all()
    serializer_class = StaffSerializer


class DoctorViewset(viewsets.ModelViewSet):
    """Manage doctor detail records with admin-only access."""

    permission_classes = [Roles('Admin')]
    queryset = DoctorDetails.objects.all()
    serializer_class = DoctorSerializer


class AppointmentViewset(viewsets.ModelViewSet):
    """Expose today's appointments for administrators only."""

    permission_classes = [Roles('Admin')]
    queryset = Appointment.objects.filter(appointment_date=timezone.localdate())
    serializer_class = AppointmentSerializer
    
class ActivityLogView(APIView):
    permission_classes = [Roles('Admin')]

    def get(self, request):
        logs = ActivityLog.objects.select_related("staff__roleid").order_by("-time")[:500]
        return Response([
            {
                "time": log.time,
                "user": log.staff.username if log.staff else "-",
                "role": log.staff.roleid.title if log.staff else "-",
                "action": log.message,
            }
            for log in logs
        ])