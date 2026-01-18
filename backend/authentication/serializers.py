from rest_framework import serializers
from .models import User

class RegisterSerializer(serializers.ModelSerializer):
    # Define the fields required from the frontend during registration
    class Meta:
        model = User
        fields = ('email', 'username', 'password', 'public_salt')
        extra_kwargs = {'password': {'write_only': True}} # Password will not be visible in API responses

    def create(self, validated_data):
        # Create the user using Django's secure password hashing method
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            public_salt=validated_data['public_salt']
        )
        return user