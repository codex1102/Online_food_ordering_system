from django.shortcuts import render
import razorpay
from django.conf import settings
from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Sum, Count
from .models import Payment
from .serializers import PaymentSerializer
from orders.models import Order, Cart, OrderItem
import json
from django.views.decorators.csrf import csrf_exempt
from decimal import Decimal

# Initialize Razorpay client
razorpay_client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))

class PaymentViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Payment.objects.filter(order__user=self.request.user)

    @action(detail=False, methods=['post'])
    def create_payment(self, request):
        try:
            # Get data from request
            amount = request.data.get('amount')
            address = request.data.get('address')
            items = request.data.get('items', [])

            if not amount or not address or not items:
                return Response(
                    {'error': 'Missing required fields'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Convert amount to paise for Razorpay
            amount_in_paise = int(float(amount) * 100)

            # Create Razorpay Order
            razorpay_order = razorpay_client.order.create({
                'amount': amount_in_paise,
                'currency': 'INR',
                'payment_capture': 1
            })

            # Get restaurant from first item
            restaurant_id = items[0]['menu_item']['restaurant']

            # Create Order
            order = Order.objects.create(
                user=request.user,
                restaurant_id=restaurant_id,
                total_amount=Decimal(amount),
                delivery_address=address,
                status='PENDING'
            )

            # Create OrderItems
            for item in items:
                OrderItem.objects.create(
                    order=order,
                    menu_item_id=item['menu_item']['id'],
                    quantity=item['quantity'],
                    price=Decimal(item['menu_item']['price'])
                )

            # Create Payment record
            payment = Payment.objects.create(
                order=order,
                razorpay_order_id=razorpay_order['id'],
                amount=Decimal(amount),
                status='PENDING'
            )

            return Response({
                'razorpay_order_id': razorpay_order['id'],
                'razorpay_key': settings.RAZORPAY_KEY_ID,
                'amount': float(amount),
                'currency': 'INR',
                'name': request.user.username,
                'email': request.user.email,
            })

        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=['post'])
    def payment_callback(self, request):
        try:
            # Get payment details
            payment_id = request.data.get('razorpay_payment_id')
            razorpay_order_id = request.data.get('razorpay_order_id')
            signature = request.data.get('razorpay_signature')

            if not all([payment_id, razorpay_order_id, signature]):
                return Response(
                    {'error': 'Missing payment parameters'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Verify signature
            params_dict = {
                'razorpay_payment_id': payment_id,
                'razorpay_order_id': razorpay_order_id,
                'razorpay_signature': signature
            }

            try:
                razorpay_client.utility.verify_payment_signature(params_dict)
            except:
                return Response(
                    {'error': 'Invalid payment signature'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Update payment record
            payment = Payment.objects.get(razorpay_order_id=razorpay_order_id)
            payment.razorpay_payment_id = payment_id
            payment.razorpay_signature = signature
            payment.status = 'SUCCESS'
            payment.save()

            # Update order status
            order = payment.order
            order.status = 'CONFIRMED'
            order.save()

            return Response({
                'status': 'success',
                'order_id': order.id,
                'payment_id': payment_id
            })

        except Payment.DoesNotExist:
            return Response(
                {'error': 'Payment record not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )

class CreateOrderView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            amount = int(float(request.data['amount']) * 100)  # Convert to paise
            
            # Get the cart and check if it has items
            cart = Cart.objects.get(user=request.user)
            if not cart.items.exists():
                return Response(
                    {'error': 'Cart is empty'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Get the restaurant from the first cart item
            restaurant = cart.items.first().menu_item.restaurant

            # Create Razorpay Order
            razorpay_order = razorpay_client.order.create({
                'amount': amount,
                'currency': 'INR',
                'payment_capture': '1'
            })

            # Create order in our database
            order = Order.objects.create(
                user=request.user,
                restaurant=restaurant,
                total_amount=float(amount) / 100,  # Convert back to rupees
                delivery_address=request.data.get('address', ''),
                status='PENDING'
            )

            # Create order items from cart items
            for cart_item in cart.items.all():
                order.items.create(
                    menu_item=cart_item.menu_item,
                    quantity=cart_item.quantity,
                    price=cart_item.menu_item.price
                )

            # Save payment details
            payment = Payment.objects.create(
                order=order,
                razorpay_order_id=razorpay_order['id'],
                amount=float(amount) / 100,
                status='PENDING'
            )

            # Clear the cart
            cart.items.all().delete()

            response_data = {
                'order_id': razorpay_order['id'],
                'amount': amount,
                'currency': 'INR',
                'key': settings.RAZORPAY_KEY_ID,
            }
            
            return Response(response_data, status=status.HTTP_200_OK)
        except Cart.DoesNotExist:
            return Response(
                {'error': 'Cart not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class PaymentCallbackView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            razorpay_payment_id = request.data.get('razorpay_payment_id')
            razorpay_order_id = request.data.get('razorpay_order_id')
            razorpay_signature = request.data.get('razorpay_signature')

            if not all([razorpay_payment_id, razorpay_order_id, razorpay_signature]):
                return Response(
                    {'error': 'Missing required payment parameters'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Verify payment signature
            params_dict = {
                'razorpay_payment_id': razorpay_payment_id,
                'razorpay_order_id': razorpay_order_id,
                'razorpay_signature': razorpay_signature
            }

            try:
                # Verify signature
                razorpay_client.utility.verify_payment_signature(params_dict)
            except razorpay.errors.SignatureVerificationError:
                return Response(
                    {'error': 'Invalid payment signature'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            try:
                # Update payment status
                payment = Payment.objects.get(razorpay_order_id=razorpay_order_id)
                payment.razorpay_payment_id = razorpay_payment_id
                payment.razorpay_signature = razorpay_signature
                payment.status = 'SUCCESS'
                payment.save()

                # Update order status
                order = payment.order
                order.status = 'CONFIRMED'
                order.save()

                return Response({
                    'status': 'Payment successful',
                    'payment_id': razorpay_payment_id,
                    'order_id': order.id
                }, status=status.HTTP_200_OK)

            except Payment.DoesNotExist:
                return Response(
                    {'error': 'Payment record not found'},
                    status=status.HTTP_404_NOT_FOUND
                )

        except json.JSONDecodeError:
            return Response(
                {'error': 'Invalid JSON data'},
                status=status.HTTP_400_BAD_REQUEST
            )
        except Exception as e:
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_order(request):
    try:
        print("Request data:", request.data)
        amount = request.data.get('amount')
        address = request.data.get('address')
        items = request.data.get('items', [])

        if not amount or not address or not items:
            return Response({
                'error': 'Amount, address and items are required'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Get restaurant from the first item
        menu_item_data = items[0].get('menu_item', {})
        restaurant = menu_item_data.get('restaurant')
        if not restaurant:
            print("Menu item data:", menu_item_data)
            return Response({
                'error': 'Restaurant information is missing'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Convert amount to paise (Razorpay expects amount in smallest currency unit)
        try:
            amount_in_paise = int(float(amount) * 100)
        except Exception as e:
            print("Amount conversion error:", str(e))
            return Response({
                'error': 'Invalid amount format'
            }, status=status.HTTP_400_BAD_REQUEST)

        if not razorpay_client:
            return Response({
                'error': 'Payment gateway is not configured properly'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        try:
            # Create Razorpay Order
            razorpay_order = razorpay_client.order.create({
                'amount': amount_in_paise,
                'currency': 'INR',
                'payment_capture': '1'
            })
            print("Razorpay order created:", razorpay_order)
        except Exception as e:
            print("Razorpay order creation error:", str(e))
            return Response({
                'error': 'Failed to create Razorpay order: ' + str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        try:
            # Create a pending order in our system
            order = Order.objects.create(
                user=request.user,
                restaurant_id=restaurant,
                total_amount=Decimal(amount),
                delivery_address=address,
                status='pending'
            )

            # Create order items
            for item in items:
                OrderItem.objects.create(
                    order=order,
                    menu_item_id=item['menu_item']['id'],
                    quantity=item['quantity'],
                    price=Decimal(item['menu_item']['price'])
                )

            # Create payment record
            Payment.objects.create(
                order=order,
                razorpay_order_id=razorpay_order['id'],
                amount=Decimal(amount),
                status='PENDING'
            )

            return Response({
                'order_id': razorpay_order['id'],
                'amount': amount_in_paise,
                'currency': 'INR',
                'key': settings.RAZORPAY_KEY_ID
            })

        except Exception as e:
            print("Database operation error:", str(e))
            # If there was an error creating the order in our system,
            # we should try to cancel the Razorpay order
            try:
                razorpay_client.order.edit(razorpay_order['id'], {'status': 'cancelled'})
            except:
                pass
            return Response({
                'error': 'Failed to create order in database: ' + str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    except Exception as e:
        print("Unexpected error:", str(e))
        return Response({
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def payment_callback(request):
    try:
        # Get payment details
        payment_id = request.data.get('razorpay_payment_id')
        razorpay_order_id = request.data.get('razorpay_order_id')
        signature = request.data.get('razorpay_signature')

        if not all([payment_id, razorpay_order_id, signature]):
            return Response({
                'error': 'Missing payment parameters'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Verify signature
        params_dict = {
            'razorpay_payment_id': payment_id,
            'razorpay_order_id': razorpay_order_id,
            'razorpay_signature': signature
        }

        try:
            razorpay_client.utility.verify_payment_signature(params_dict)
        except Exception:
            return Response({
                'error': 'Invalid payment signature'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Update payment record
        try:
            payment = Payment.objects.get(razorpay_order_id=razorpay_order_id)
            payment.razorpay_payment_id = payment_id
            payment.razorpay_signature = signature
            payment.status = 'SUCCESS'
            payment.save()

            # Update order status
            order = payment.order
            order.status = 'confirmed'
            order.save()

            return Response({
                'status': 'Payment successful',
                'order_id': order.id,
                'payment_id': payment_id
            })

        except Payment.DoesNotExist:
            return Response({
                'error': 'Payment record not found'
            }, status=status.HTTP_404_NOT_FOUND)

    except Exception as e:
        return Response({
            'error': str(e)
        }, status=status.HTTP_400_BAD_REQUEST)

class AdminPaymentViewSet(viewsets.ModelViewSet):
    serializer_class = PaymentSerializer
    permission_classes = [IsAuthenticated, IsAdminUser]
    queryset = Payment.objects.all().order_by('-created_at')

    def list(self, request, *args, **kwargs):
        try:
            queryset = self.get_queryset()
            serializer = self.get_serializer(queryset, many=True)
            print("Payments data:", serializer.data)  # Debug print
            return Response(serializer.data)
        except Exception as e:
            print("Error in AdminPaymentViewSet list:", str(e))  # Debug print
            return Response(
                {'error': f'Failed to fetch payments: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    def get_queryset(self):
        try:
            queryset = Payment.objects.all().order_by('-created_at')
            # Optimize query with select_related
            queryset = queryset.select_related(
                'order',
                'order__user',
                'order__restaurant'
            )
            print(f"Found {queryset.count()} payments")  # Debug print
            return queryset
        except Exception as e:
            print("Error in get_queryset:", str(e))  # Debug print
            return Payment.objects.none()

    @action(detail=False, methods=['get'], url_path='stats')
    def stats(self, request):
        total_payments = Payment.objects.count()
        successful_payments = Payment.objects.filter(status='SUCCESS').count()
        failed_payments = Payment.objects.filter(status='FAILED').count()
        total_revenue = Payment.objects.filter(status='SUCCESS').aggregate(
            total=Sum('amount')
        )['total'] or 0

        return Response({
            'total_payments': total_payments,
            'successful_payments': successful_payments,
            'failed_payments': failed_payments,
            'total_revenue': float(total_revenue)
        })
