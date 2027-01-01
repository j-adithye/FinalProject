from django.shortcuts import render
from rest_framework.response import Response
from rest_framework import status
# Create your views here.

from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import ValidationError
from rest_framework.decorators import action
from adminmodule.models import PrescriptionTest
from .models import LabResult
from .serializer import LabRequestSerializer, LabResultSerializer
from .permission import IsLabTechnician

from datetime import date
from django.utils import timezone

from decimal import Decimal
from rest_framework import generics, serializers
from adminmodule.models import Test
from CareDeskProject.auth import Roles

# Lab module views coordinate request listing and result submission for technicians.


class LabRequestViewSet(viewsets.ModelViewSet):
    """Expose lab requests and allow technicians to mark a request as issued."""

    serializer_class = LabRequestSerializer
    permission_classes = [IsAuthenticated, IsLabTechnician]
    http_method_names = ["get", "patch", "head", "options"]

    def get_queryset(self):
        """Return test requests for the selected day or the current date by default."""
        date_str = self.request.query_params.get("date")

        if date_str:
            try:
                selected_date = date.fromisoformat(date_str)
            except ValueError:
                raise ValidationError({"date": "Use YYYY-MM-DD format."})
        else:
            selected_date = timezone.localdate()

        queryset = PrescriptionTest.objects.select_related(
            "prescription__appointment__patient",
            "test"
        )

        queryset = queryset.filter(
            prescription__appointment__appointment_date=selected_date
        )
        return queryset

    @action(detail=True, methods=["patch"], url_path="issue")
    def issue(self, request, pk=None):
        """Mark a pending lab request as issued when the technician processes it."""
        test = self.get_object()

        if test.status != "PENDING":
            raise ValidationError("Only pending tests can be issued.")

        test.status = "ISSUED"
        test.save(update_fields=["status"])

        return Response({
            "message": "Test issued successfully.",
            "prescription_test_id": test.pk,
            "status": test.status
        }, status=status.HTTP_200_OK)


class LabRequestStatusViewSet(viewsets.ModelViewSet):
    """Read and patch the status of lab requests without changing the original request object."""

    serializer_class = LabRequestSerializer
    permission_classes = [IsAuthenticated, IsLabTechnician]
    http_method_names = ["get", "patch", "head", "options"]

    def get_queryset(self):
        """Return all prescription tests with related patient and test metadata."""
        return PrescriptionTest.objects.select_related(
            "prescription__appointment__patient",
            "test"
        ).all()

    def update(self, request, *args, **kwargs):
        """Allow partial patching of a lab request status only."""
        partial = kwargs.pop("partial", False)
        instance = self.get_object()

        if not partial:
            raise ValidationError(
                "Use PATCH to update the test status."
            )

        serializer = self.get_serializer(
            instance,
            data=request.data,
            partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(serializer.data)


class LabResultViewSet(viewsets.ModelViewSet):
    """Store and retrieve laboratory results created by a technician."""

    serializer_class = LabResultSerializer
    permission_classes = [IsAuthenticated, IsLabTechnician]
    http_method_names = [
        "get", "post", "patch", "head", "options"
    ]

    def get_queryset(self):
        """Return results created by the active technician and filter optionally by patient/date."""
        queryset = LabResult.objects.filter(
            technician=self.request.user
        ).select_related(
            "prescription_test__test",
            "prescription_test__prescription__appointment__patient",
            "technician",
        )

        patient_id = self.request.query_params.get("patientid")
        if patient_id:
            if not patient_id.isdigit():
                raise ValidationError({
                    "patientid": "Patient ID must be a number."
                })

            queryset = queryset.filter(
                prescription_test__prescription__appointment__patient_id=patient_id
            )

        date_str = self.request.query_params.get("date")
        if date_str:
            queryset = queryset.filter(created_at__date=date_str)

        return queryset.order_by("-created_at")

    def perform_create(self, serializer):
        result = serializer.save(technician=self.request.user)
        test_line = result.prescription_test
        test_line.status = "COMPLETED"
        test_line.save(update_fields=["status"])

class TestSerializer(serializers.ModelSerializer):
    unit_price = serializers.DecimalField(max_digits=8, decimal_places=2, min_value=Decimal("0.01"))

    class Meta:
        model = Test
        fields = ["id", "test_name", "unit_price", "stock_left", "is_active"]
        read_only_fields = ["id", "is_active"]

    def validate_test_name(self, value):
        if Test.objects.filter(test_name__iexact=value).exists():
            raise serializers.ValidationError("This test already exists.")
        return value


class TestCatalogView(generics.ListCreateAPIView):
    permission_classes = [Roles('LabTechnician')]
    queryset = Test.objects.all().order_by("test_name")
    serializer_class = TestSerializer