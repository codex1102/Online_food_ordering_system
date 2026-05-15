from django.contrib import admin
from .models import Payment

@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ('order', 'amount', 'status', 'created_at', 'razorpay_order_id')
    list_filter = ('status', 'created_at')
    search_fields = ('order__user__username', 'razorpay_order_id', 'razorpay_payment_id')
