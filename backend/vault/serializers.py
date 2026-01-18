from rest_framework import serializers
from .models import WorkSession

class WorkSessionSerializer(serializers.ModelSerializer):
    class Meta:
        model = WorkSession
        # We include all necessary fields for the frontend
        fields = ['id', 'activity_type', 'encrypted_title', 'encrypted_notes', 'encrypted_steps', 'start_time', 'end_time', 'duration', 'is_active', 'is_deleted']
        read_only_fields = ['id', 'end_time']

    def create(self, validated_data):
        # Automatically assign the logged-in user to the session
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)