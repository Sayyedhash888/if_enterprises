from django.shortcuts import render
from django.core.paginator import Paginator

from .models import Product, Category


# ──────────────────────────────────────────────
# Sample data so the site works with an empty DB
# ──────────────────────────────────────────────
SAMPLE_PRODUCTS = [
    {
        'name': 'Royal Party Dress',
        'slug': 'royal-party-dress',
        'wholesale_price': 450,
        'mrp': 899,
        'image': 'images/product-1.jpg',
        'sizes': ['2-3Y', '4-5Y', '6-7Y'],
        'colors': ['Purple', 'Pink', 'Red'],
        'min_order_qty': 10,
        'category': 'Party Wear',
        'fabric': 'Silk Blend',
        'stock': 500,
        'description': (
            'Elegant party dress with sequin detailing, perfect for '
            'celebrations. Premium silk blend fabric with comfortable lining.'
        ),
        'discount_percent': 50,
    },
    {
        'name': 'Classic Boys Suit',
        'slug': 'classic-boys-suit',
        'wholesale_price': 550,
        'mrp': 1199,
        'image': 'images/product-2.jpg',
        'sizes': ['3-4Y', '5-6Y', '7-8Y'],
        'colors': ['Navy', 'Black', 'Grey'],
        'min_order_qty': 10,
        'category': 'Formal Wear',
        'fabric': 'Cotton Poly',
        'stock': 350,
        'description': (
            'Three-piece formal suit with bow tie. Perfect for weddings '
            'and formal events.'
        ),
        'discount_percent': 54,
    },
    {
        'name': 'Baby Romper Set',
        'slug': 'baby-romper-set',
        'wholesale_price': 280,
        'mrp': 599,
        'image': 'images/product-3.jpg',
        'sizes': ['0-6M', '6-12M', '12-18M'],
        'colors': ['Pastel Pink', 'Sky Blue', 'Mint'],
        'min_order_qty': 20,
        'category': 'Baby Wear',
        'fabric': '100% Cotton',
        'stock': 800,
        'description': (
            'Soft cotton romper set with matching hat. Gentle on baby skin.'
        ),
        'discount_percent': 53,
    },
    {
        'name': 'Ethnic Lehenga Set',
        'slug': 'ethnic-lehenga-set',
        'wholesale_price': 650,
        'mrp': 1399,
        'image': 'images/product-4.jpg',
        'sizes': ['2-3Y', '4-5Y', '6-7Y'],
        'colors': ['Magenta', 'Royal Blue', 'Maroon'],
        'min_order_qty': 10,
        'category': 'Ethnic Wear',
        'fabric': 'Brocade Silk',
        'stock': 250,
        'description': (
            'Traditional lehenga choli with gold embroidery. Ideal for '
            'festive occasions.'
        ),
        'discount_percent': 54,
    },
    {
        'name': 'Winter Puffer Jacket',
        'slug': 'winter-puffer-jacket',
        'wholesale_price': 520,
        'mrp': 1099,
        'image': 'images/product-5.jpg',
        'sizes': ['3-4Y', '5-6Y', '7-8Y', '9-10Y'],
        'colors': ['Red', 'Navy', 'Black'],
        'min_order_qty': 15,
        'category': 'Winter Wear',
        'fabric': 'Polyester Fill',
        'stock': 400,
        'description': (
            'Warm puffer jacket with fur-lined hood. Water-resistant '
            'outer shell.'
        ),
        'discount_percent': 53,
    },
    {
        'name': 'Casual Denim Set',
        'slug': 'casual-denim-set',
        'wholesale_price': 380,
        'mrp': 799,
        'image': 'images/product-6.jpg',
        'sizes': ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
        'colors': ['Blue', 'Light Wash', 'Black'],
        'min_order_qty': 12,
        'category': 'Casual Wear',
        'fabric': 'Denim Cotton',
        'stock': 600,
        'description': (
            'Trendy denim jacket and jeans combo. Comfortable stretch denim.'
        ),
        'discount_percent': 52,
    },
]

SAMPLE_CATEGORIES = [
    'Party Wear',
    'Formal Wear',
    'Baby Wear',
    'Ethnic Wear',
    'Winter Wear',
    'Casual Wear',
]


# ──────────────────────────────────────────────
# Views
# ──────────────────────────────────────────────

def home(request):
    products = list(Product.objects.filter(is_featured=True, is_active=True)[:6])
    if not products:
        products = SAMPLE_PRODUCTS
        using_samples = True
    else:
        using_samples = False
    return render(request, 'home.html', {
        'products': products,
        'using_samples': using_samples,
    })


def catalog(request):
    category_filter = request.GET.get('category', '')
    products = Product.objects.filter(is_active=True)
    categories = Category.objects.all()

    if category_filter:
        products = products.filter(category__slug=category_filter)

    if not products.exists():
        products = SAMPLE_PRODUCTS
        if category_filter:
            products = [
                p for p in products
                if p['category'].lower().replace(' ', '-') == category_filter
            ]
        categories = SAMPLE_CATEGORIES
        using_samples = True
    else:
        using_samples = False

    paginator = Paginator(products if not using_samples else products, 12)
    page = request.GET.get('page')
    products_page = paginator.get_page(page)

    return render(request, 'catalog.html', {
        'products': products_page,
        'categories': categories,
        'using_samples': using_samples,
        'current_category': category_filter,
    })


def product_detail(request, slug):
    try:
        product = Product.objects.get(slug=slug, is_active=True)
        using_samples = False
    except Product.DoesNotExist:
        product = next(
            (p for p in SAMPLE_PRODUCTS if p['slug'] == slug), None
        )
        if not product:
            from django.http import Http404
            raise Http404
        using_samples = True

    return render(request, 'product_detail.html', {
        'product': product,
        'using_samples': using_samples,
    })
