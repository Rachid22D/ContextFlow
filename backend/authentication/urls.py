from django.urls import path
from .views import RegisterView, get_user_salt, RotateKeyView
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
    # Endpoint for user registration
    path('register/', RegisterView.as_view(), name='auth_register'),
    
    # Endpoints for JWT Login (Obtain Token) and Refreshing it
    path('login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    # Salt
    path('get-salt/', get_user_salt, name='get_user_salt'),
    # Key Rotation
    path('rotate-key/', RotateKeyView.as_view(), name='rotate_key'),
]