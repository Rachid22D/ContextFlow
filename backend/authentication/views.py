from django.shortcuts import render
from rest_framework import status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from rest_framework.decorators import api_view, permission_classes
from django.db import transaction
from .serializers import RegisterSerializer
from .models import User
from vault.models import WorkSession

class RegisterView(APIView):
    # This view should be accessible to everyone, even unauthenticated users
    permission_classes = [AllowAny]

    def post(self, request):
        # Initialize the serializer with the incoming JSON data from React
        serializer = RegisterSerializer(data=request.data)
        
        # Validate the data (checks email uniqueness, required fields, etc.)
        if serializer.is_valid():
            # The .save() method calls the .create() we defined in the serializer
            serializer.save()
            return Response(
                {"message": "User registered successfully"}, 
                status=status.HTTP_201_CREATED
            )
        
        # If data is invalid (e.g. email already exists), return the errors
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([AllowAny])
def get_user_salt(request):
    """
    Given an email, return the public_salt associated with that user.
    This is used by React to derive the encryption key before login.
    """
    email = request.data.get('email')
    
    if not email:
        return Response({"error": "Email is required"}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        user = User.objects.get(email=email)
        return Response({"public_salt": user.public_salt}, status=status.HTTP_200_OK)
    except User.DoesNotExist:
        # For security, we might not want to reveal if email exists, 
        # but for this logic, we need the salt.
        return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)

class RotateKeyView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        """
        Rotates the master key: updates user password, public_salt, 
        and re-encrypts all associated sessions.
        """
        new_password = request.data.get('new_password')
        new_salt = request.data.get('new_salt')
        reencrypted_sessions = request.data.get('sessions', [])

        if not new_password or not new_salt:
            return Response(
                {"error": "New password and salt are required"}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        user = request.user
        
        # 1. Update User Credentials
        user.set_password(new_password)
        user.public_salt = new_salt
        user.save()

        # 2. Batch Update Sessions
        # sessions is expected to be a list of {id, encrypted_title, encrypted_notes, encrypted_steps}
        updated_count = 0
        for session_data in reencrypted_sessions:
            try:
                session = WorkSession.objects.get(id=session_data['id'], user=user)
                session.encrypted_title = session_data['encrypted_title']
                session.encrypted_notes = session_data.get('encrypted_notes', "")
                session.encrypted_steps = session_data.get('encrypted_steps', "")
                session.save()
                updated_count += 1
            except WorkSession.DoesNotExist:
                continue

        return Response({
            "message": "Key rotation successful",
            "sessions_updated": updated_count
        }, status=status.HTTP_200_OK)