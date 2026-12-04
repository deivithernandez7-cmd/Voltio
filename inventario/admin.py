from django.contrib import admin
from .models import Categoria, Producto

admin.site.site_header = 'Voltio Electrónica'
admin.site.site_title = 'Voltio Admin'
admin.site.index_title = 'Panel de administración'


@admin.register(Categoria)
class CategoriaAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'total_productos')
    search_fields = ('nombre',)

    @admin.display(description='Productos')
    def total_productos(self, obj):
        return obj.productos.count()


@admin.register(Producto)
class ProductoAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'marca', 'categoria', 'precio', 'stock', 'estado')
    list_editable = ('precio', 'stock')
    list_filter = ('categoria', 'marca')
    search_fields = ('nombre', 'marca', 'descripcion')
    list_select_related = ('categoria',)
    autocomplete_fields = ('categoria',)
    ordering = ('-id',)
    list_per_page = 15
    actions = ['marcar_agotado', 'sumar_diez_stock']

    fieldsets = (
        ('Información general', {'fields': ('nombre', 'marca', 'categoria', 'descripcion')}),
        ('Precio e inventario', {'fields': ('precio', 'stock')}),
    )

    @admin.display(description='Estado')
    def estado(self, obj):
        if obj.stock == 0:
            return 'Agotado'
        if obj.stock <= 5:
            return f'Últimas {obj.stock}'
        return 'Disponible'

    @admin.action(description='Marcar seleccionados como agotados')
    def marcar_agotado(self, request, queryset):
        n = queryset.update(stock=0)
        self.message_user(request, f'{n} producto(s) marcados como agotados.')

    @admin.action(description='Sumar 10 al stock de los seleccionados')
    def sumar_diez_stock(self, request, queryset):
        from django.db.models import F
        n = queryset.update(stock=F('stock') + 10)
        self.message_user(request, f'Se sumaron 10 unidades a {n} producto(s).')