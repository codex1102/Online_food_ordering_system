from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Cart, CartItem, Order, OrderItem
from restaurants.models import MenuItem, Restaurant
from restaurants.serializers import MenuItemSerializer, RestaurantSerializer

class CartItemSerializer(serializers.ModelSerializer):
    menu_item = MenuItemSerializer(read_only=True)
    menu_item_id = serializers.PrimaryKeyRelatedField(
        source='menu_item',
        queryset=MenuItem.objects.all(),
        write_only=True
    )
    price = serializers.SerializerMethodField()
    total = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = ['id', 'menu_item', 'menu_item_id', 'quantity', 'price', 'total']

    def get_price(self, obj):
        return float(obj.menu_item.price) if obj.menu_item else 0.0

    def get_total(self, obj):
        return float(obj.menu_item.price * obj.quantity) if obj.menu_item else 0.0

class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_amount = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = ['id', 'items', 'total_amount', 'created_at']

    def get_total_amount(self, obj):
        return float(sum(item.menu_item.price * item.quantity for item in obj.items.all()))

class UserSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'name']
    
    def get_name(self, obj):
        return f"{obj.first_name} {obj.last_name}".strip() or obj.username

class OrderItemSerializer(serializers.ModelSerializer):
    menu_item = MenuItemSerializer(read_only=True)
    product_name = serializers.CharField(source='menu_item.name', read_only=True)
    product_image = serializers.ImageField(source='menu_item.image', read_only=True)
    product_description = serializers.CharField(source='menu_item.description', read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'menu_item', 'product_name', 'product_image', 'product_description', 'quantity', 'price']

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    restaurant = RestaurantSerializer(read_only=True)
    restaurant_id = serializers.PrimaryKeyRelatedField(
        source='restaurant',
        queryset=Restaurant.objects.all(),
        write_only=True
    )
    user = UserSerializer(read_only=True)
    restaurant_name = serializers.CharField(source='restaurant.name', read_only=True)
    restaurant_address = serializers.CharField(source='restaurant.address', read_only=True)
    customer_name = serializers.SerializerMethodField()
    estimated_delivery_time = serializers.DateTimeField(read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'user', 'customer_name', 'restaurant', 'restaurant_id',
            'restaurant_name', 'restaurant_address', 'total_amount',
            'status', 'delivery_address', 'items', 'created_at',
            'estimated_delivery_time'
        ]
        read_only_fields = ['total_amount', 'status', 'estimated_delivery_time']

    def get_customer_name(self, obj):
        if obj.user.get_full_name():
            return f"{obj.user.get_full_name()} ({obj.user.username})"
        return obj.user.username