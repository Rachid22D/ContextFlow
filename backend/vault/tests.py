from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model
from .models import WorkSession
from django.utils import timezone
import datetime

User = get_user_model()

class WorkSessionModelTest(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(email='test@example.com', username='testuser', password='password123')

    def test_create_work_session(self):
        """Test that a work session can be created with default values."""
        session = WorkSession.objects.create(
            user=self.user,
            encrypted_title="Encrypted Title",
            start_time=timezone.now()
        )
        self.assertEqual(session.activity_type, "General Work")
        self.assertEqual(session.duration, 0)
        self.assertFalse(session.is_active)
        self.assertFalse(session.is_deleted)
        self.assertIn("Session", str(session))

class WorkSessionAPITest(APITestCase):
    def setUp(self):
        self.user_a = User.objects.create_user(email='user_a@example.com', username='usera', password='password123')
        self.user_b = User.objects.create_user(email='user_b@example.com', username='userb', password='password123')
        
        # Create a session for User A
        self.session_a = WorkSession.objects.create(
            user=self.user_a,
            encrypted_title="User A Session",
            start_time=timezone.now()
        )
        
        self.list_url = reverse('session-list')
        self.detail_url = reverse('session-detail', kwargs={'pk': self.session_a.pk})

    def test_unauthenticated_access_denied(self):
        """Ensure unauthenticated users cannot access the API."""
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_authenticated_user_isolation(self):
        """Ensure users can only see their own sessions."""
        self.client.force_authenticate(user=self.user_b)
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # User B should see 0 sessions since they haven't created any
        self.assertEqual(len(response.data['results']), 0)

        self.client.force_authenticate(user=self.user_a)
        response = self.client.get(self.list_url)
        self.assertEqual(len(response.data['results']), 1)
        self.assertEqual(response.data['results'][0]['encrypted_title'], "User A Session")

    def test_soft_delete(self):
        """Ensure DELETE request performs a soft delete."""
        self.client.force_authenticate(user=self.user_a)
        response = self.client.delete(self.detail_url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        
        # Check that the record still exists in the DB but is marked as deleted
        self.session_a.refresh_from_db()
        self.assertTrue(self.session_a.is_deleted)
        
        # Ensure it no longer appears in the list
        response = self.client.get(self.list_url)
        self.assertEqual(len(response.data['results']), 0)

    def test_date_filtering(self):
        """Verify the 'date' query parameter correctly filters sessions."""
        self.client.force_authenticate(user=self.user_a)
        
        # Create a session yesterday
        yesterday = timezone.now() - datetime.timedelta(days=1)
        WorkSession.objects.create(
            user=self.user_a,
            encrypted_title="Yesterday Session",
            start_time=yesterday
        )
        
        # Filter for today
        today_str = timezone.now().date().isoformat()
        response = self.client.get(f"{self.list_url}?date={today_str}")
        self.assertEqual(len(response.data['results']), 1)
        
        # Filter for yesterday
        yesterday_str = yesterday.date().isoformat()
        response = self.client.get(f"{self.list_url}?date={yesterday_str}")
        self.assertEqual(len(response.data['results']), 1)
        self.assertEqual(response.data['results'][0]['encrypted_title'], "Yesterday Session")

    def test_pagination(self):
        """Validate that the response is paginated (10 items per page)."""
        self.client.force_authenticate(user=self.user_a)
        
        # Create 11 more sessions (total 12)
        for i in range(11):
            WorkSession.objects.create(
                user=self.user_a,
                encrypted_title=f"Session {i}",
                start_time=timezone.now()
            )
            
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 10) # Limit of 10
        self.assertIn('next', response.data)
        self.assertEqual(response.data['count'], 12)
