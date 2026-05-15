from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Payment
from orders.models import Order

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'full_name']

    def get_full_name(self, obj):
        return f"{obj.first_name} {obj.last_name}".strip() or obj.username

class OrderSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = Order
        fields = ['id', 'user', 'total_amount', 'status', 'created_at']

class PaymentSerializer(serializers.ModelSerializer):
    order = OrderSerializer(read_only=True)
    customer_name = serializers.SerializerMethodField()
    
    class Meta:
        model = Payment
        fields = [
            'id', 'order', 'razorpay_order_id', 'razorpay_payment_id',
            'amount', 'status', 'created_at', 'customer_name'
        ]
        read_only_fields = ['razorpay_payment_id', 'status']

    def get_customer_name(self, obj):
        if obj.order and obj.order.user:
            user = obj.order.user
            full_name = f"{user.first_name} {user.last_name}".strip()
            return full_name or user.username
        return None 