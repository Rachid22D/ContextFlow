from django.shortcuts import render
from rest_framework import viewsets, permissions, pagination, decorators
from rest_framework.response import Response
from .models import WorkSession
from .serializers import WorkSessionSerializer

class StandardResultsSetPagination(pagination.PageNumberPagination):
    page_size = 10
    page_size_query_param = 'page_size'
    max_page_size = 100

class WorkSessionViewSet(viewsets.ModelViewSet):
    serializer_class = WorkSessionSerializer
    permission_classes = [permissions.IsAuthenticated] # Only logged-in users
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        # A user should only see their own non-deleted encrypted sessions
        queryset = WorkSession.objects.filter(
            user=self.request.user, 
            is_deleted=False
        ).order_by('-start_time')
        
        # Support filtering by date (YYYY-MM-DD)
        date_param = self.request.query_params.get('date')
        if date_param:
            queryset = queryset.filter(start_time__date=date_param)
            
        return queryset

    @decorators.action(detail=False, methods=['get'], url_path='all-for-rotation')
    def all_for_rotation(self, request):
        """
        Special endpoint to retrieve ALL sessions for the current user,
        including soft-deleted ones, for the purpose of key rotation/re-encryption.
        """
        queryset = WorkSession.objects.filter(user=request.user)
        # No pagination for this one to simplify the rotation flow
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    def perform_destroy(self, instance):
        # Soft delete: just mark as deleted
        instance.is_deleted = True
        instance.save()
