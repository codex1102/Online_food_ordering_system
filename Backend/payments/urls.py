from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PaymentViewSet, AdminPaymentViewSet

# Router for regular payment endpoints
router = DefaultRouter()
router.register(r'payments', PaymentViewSet, basename='payment')

# Router for admin payment endpoints
admin_router = DefaultRouter()
admin_router.register(r'admin/payments', AdminPaymentViewSet, basename='admin-payment')

urlpatterns = [
    # Include both routers
    path('', include(router.urls)),
    path('', include(admin_router.urls)),
] 