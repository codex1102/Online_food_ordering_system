from django.contrib import admin
from django.utils.html import format_html
from django.urls import reverse
from .models import Cart, CartItem, Order, OrderItem

@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ('user', 'created_at')
    search_fields = ('user__username',)

@admin.register(CartItem)
class CartItemAdmin(admin.ModelAdmin):
    list_display = ('cart', 'menu_item', 'quantity')
    search_fields = ('cart__user__username', 'menu_item__name')

class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ('menu_item', 'quantity', 'price')
    can_delete = False
    max_num = 0
    show_change_link = True

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('order_id', 'get_customer_name', 'get_restaurant_name', 'total_amount', 'status', 'created_at', 'action_buttons')
    list_filter = ('status', 'created_at', 'restaurant')
    search_fields = ('id', 'user__username', 'user__first_name', 'user__last_name', 'restaurant__name')
    readonly_fields = ('created_at', 'updated_at', 'total_amount')
    inlines = [OrderItemInline]
    list_per_page = 20

    def order_id(self, obj):
        return f"#{obj.id}"
    order_id.short_description = 'Order ID'
    order_id.admin_order_field = 'id'

    def get_customer_name(self, obj):
        full_name = obj.user.get_full_name()
        if full_name:
            return f"{full_name} ({obj.user.username})"
        return obj.user.username
    get_customer_name.short_description = 'Customer'
    get_customer_name.admin_order_field = 'user__username'

    def get_restaurant_name(self, obj):
        return obj.restaurant.name if obj.restaurant else 'N/A'
    get_restaurant_name.short_description = 'Restaurant'
    get_restaurant_name.admin_order_field = 'restaurant__name'

    def get_queryset(self, request):
        return super().get_queryset(request).select_related(
            'user',
            'restaurant'
        ).prefetch_related('items', 'items__menu_item')

    fieldsets = (
        ('Order Details', {
            'fields': (
                ('id', 'status'),
                ('total_amount', 'created_at'),
                'delivery_address',
                'estimated_delivery_time'
            )
        }),
        ('Customer Details', {
            'fields': (
                'user',
            )
        }),
        ('Restaurant Details', {
            'fields': (
                'restaurant',
            )
        }),
    )

    def action_buttons(self, obj):
        buttons = []
        if obj.status == 'pending':
            buttons.append(f'<a class="button" href="{reverse("admin:orders_order_change", args=[obj.id])}?status=confirmed">Confirm</a>')
            buttons.append(f'<a class="button" href="{reverse("admin:orders_order_change", args=[obj.id])}?status=cancelled">Cancel</a>')
        elif obj.status == 'confirmed':
            buttons.append(f'<a class="button" href="{reverse("admin:orders_order_change", args=[obj.id])}?status=preparing">Prepare</a>')
            buttons.append(f'<a class="button" href="{reverse("admin:orders_order_change", args=[obj.id])}?status=cancelled">Cancel</a>')
        elif obj.status == 'preparing':
            buttons.append(f'<a class="button" href="{reverse("admin:orders_order_change", args=[obj.id])}?status=out_for_delivery">Out for Delivery</a>')
            buttons.append(f'<a class="button" href="{reverse("admin:orders_order_change", args=[obj.id])}?status=cancelled">Cancel</a>')
        elif obj.status == 'out_for_delivery':
            buttons.append(f'<a class="button" href="{reverse("admin:orders_order_change", args=[obj.id])}?status=delivered">Mark Delivered</a>')
            buttons.append(f'<a class="button" href="{reverse("admin:orders_order_change", args=[obj.id])}?status=cancelled">Cancel</a>')
        return format_html(' '.join(buttons))
    action_buttons.short_description = 'Actions'

    def response_change(self, request, obj):
        if 'status' in request.GET:
            obj.status = request.GET['status']
            obj.save()
            self.message_user(request, f"Order #{obj.id} status updated to {obj.status}")
        return super().response_change(request, obj)

@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ('order_ref', 'menu_item_name', 'quantity', 'price')
    search_fields = ('order__id', 'menu_item__name', 'order__user__username')
    list_filter = ('order__status',)

    def order_ref(self, obj):
        return f"Order #{obj.order.id}"
    order_ref.short_description = 'Order'
    order_ref.admin_order_field = 'order__id'

    def menu_item_name(self, obj):
        return obj.menu_item.name
    menu_item_name.short_description = 'Menu Item'
    menu_item_name.admin_order_field = 'menu_item__name'

    def get_queryset(self, request):
        return super().get_queryset(request).select_related(
            'order',
            'menu_item',
            'order__user'
        )
