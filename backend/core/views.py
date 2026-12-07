
from django.db import transaction
from django.db.models import Sum
from rest_framework import viewsets
from rest_framework.filters import SearchFilter
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import status
from .models import Product, Order, StockMovement
from .serializers import ProductSerializer, OrderSerializer, StockMovementSerializer

class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    filter_backends = [SearchFilter]
    search_fields = ['name', 'sku']

    def get_queryset(self):
        queryset = Product.objects.all()
        low_stock = self.request.query_params.get('low_stock')

        if low_stock == 'true':
            queryset = queryset.filter(quantity__lt=10)

        return queryset

    @action(detail=True, methods=['patch'])
    def update_stock(self, request, pk=None):
        product = self.get_object()

        quantity = request.data.get('quantity')

        if quantity is None:
            return Response(
                {'error': 'Quantity is required'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            quantity = int(quantity)

            if quantity < 0:
                raise ValueError()

        except (ValueError, TypeError):
            return Response(
                {'error': 'Enter a valid quantity'},
                status=status.HTTP_400_BAD_REQUEST
            )

        product.quantity = quantity
        product.save()

        return Response({
            'message': 'Stock updated successfully',
            'quantity': product.quantity
        })

class OrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer

    @action(detail=False, methods=['get'])
    def dashboard(self, request):
        total_products = Product.objects.count()
        total_orders = Order.objects.count()

        total_revenue = Order.objects.filter(
            status='Completed'
        ).aggregate(total=Sum('total_amount'))['total'] or 0

        low_stock_count = Product.objects.filter(
            quantity__lt=10
        ).count()

        recent_orders = Order.objects.order_by(
            '-created_at'
        )[:5]

        return Response({
            'total_products': total_products,
            'total_orders': total_orders,
            'total_revenue': total_revenue,
            'low_stock_count': low_stock_count,
            'recent_orders': OrderSerializer(
                recent_orders, many=True
            ).data
        })

    @transaction.atomic
    def destroy(self, request, *args, **kwargs):
        order = self.get_object()

        order = Order.objects.select_for_update().get(pk=order.pk)

        if order.status != 'Cancelled':
            for item in order.items.all():
                product = Product.objects.select_for_update().get(
                    pk=item.product_id
                )

                product.quantity += item.quantity
                product.save()

                StockMovement.objects.create(
                    product=product,
                    movement_type='IN',
                    quantity=item.quantity,
                    note=f'Order #{order.id} deleted'
                )

        order.delete()

        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=['post'])
    @transaction.atomic
    def cancel(self, request, pk=None):
        order = Order.objects.select_for_update().get(pk=pk)

        if order.status == 'Cancelled':
            return Response(
                {"message": "Order is already cancelled."},
                status=status.HTTP_400_BAD_REQUEST
            )

        for item in order.items.all():
            product = Product.objects.select_for_update().get(pk=item.product_id)
            product.quantity += item.quantity
            product.save()

            StockMovement.objects.create(
                product=product,
                movement_type='IN',
                quantity=item.quantity,
                note=f'Order #{order.id} cancelled'
            )

        order.status = 'Cancelled'
        order.save()

        return Response({"message": "Order cancelled and stock restored."})


class StockMovementViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = StockMovement.objects.select_related('product').all().order_by('-created_at')
    serializer_class = StockMovementSerializer