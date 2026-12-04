from django.shortcuts import render, redirect, get_object_or_404
from django.core.paginator import Paginator
from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.db.models import Count
from django.urls import reverse
from .models import Categoria, Producto
from .forms import ProductoForm, CategoriaForm


def catalogo(request):
    cat = request.GET.get('cat', '')
    q = request.GET.get('q', '').strip()
    sort = request.GET.get('sort', 'rel')

    productos = Producto.objects.select_related('categoria')
    if cat.isdigit():
        productos = productos.filter(categoria_id=cat)
    else:
        cat = ''
    if q:
        productos = productos.filter(nombre__icontains=q) | productos.filter(marca__icontains=q)

    orden = {'asc': 'precio', 'desc': '-precio', 'az': 'nombre'}.get(sort, '-id')
    productos = productos.order_by(orden)

    params = ''
    if cat:
        params += f'&cat={cat}'
    if q:
        params += f'&q={q}'
    params += f'&sort={sort}'

    pagina = Paginator(productos, 8).get_page(request.GET.get('page'))
    return render(request, 'inventario/catalogo.html', {
        'pagina': pagina,
        'categorias': Categoria.objects.annotate(total=Count('productos')),
        'total_todos': Producto.objects.count(),
        'cat': cat,
        'q': q,
        'sort': sort,
        'params': params,
    })


# ---------- Productos ----------

@login_required
def producto_crear(request):
    form = ProductoForm(request.POST or None, request.FILES or None)
    if form.is_valid():
        form.save()
        messages.success(request, 'Producto creado correctamente.')
        return redirect('catalogo')
    return render(request, 'inventario/producto_form.html', {'form': form, 'titulo': 'Nuevo producto'})


@login_required
def producto_editar(request, pk):
    producto = get_object_or_404(Producto, pk=pk)
    form = ProductoForm(request.POST or None, request.FILES or None, instance=producto)
    if form.is_valid():
        form.save()
        messages.success(request, 'Producto actualizado.')
        return redirect('catalogo')
    return render(request, 'inventario/producto_form.html', {'form': form, 'titulo': 'Editar producto'})


@login_required
def producto_eliminar(request, pk):
    producto = get_object_or_404(Producto, pk=pk)
    if request.method == 'POST':
        producto.delete()
        messages.success(request, 'Producto eliminado.')
        return redirect('catalogo')
    return render(request, 'inventario/producto_eliminar.html', {'producto': producto})


# ---------- Categorías ----------

@login_required
def categoria_lista(request):
    categorias = Categoria.objects.annotate(total=Count('productos')).order_by('nombre')
    return render(request, 'inventario/categorias.html', {'categorias': categorias})


@login_required
def categoria_crear(request):
    form = CategoriaForm(request.POST or None)
    if form.is_valid():
        form.save()
        messages.success(request, 'Categoría creada correctamente.')
        return redirect('categoria_lista')
    return render(request, 'inventario/producto_form.html', {
        'form': form, 'titulo': 'Nueva categoría', 'volver': reverse('categoria_lista')})


@login_required
def categoria_editar(request, pk):
    categoria = get_object_or_404(Categoria, pk=pk)
    form = CategoriaForm(request.POST or None, instance=categoria)
    if form.is_valid():
        form.save()
        messages.success(request, 'Categoría actualizada.')
        return redirect('categoria_lista')
    return render(request, 'inventario/producto_form.html', {
        'form': form, 'titulo': 'Editar categoría', 'volver': reverse('categoria_lista')})


@login_required
def categoria_eliminar(request, pk):
    categoria = get_object_or_404(Categoria, pk=pk)
    if request.method == 'POST':
        categoria.delete()
        messages.success(request, 'Categoría eliminada.')
        return redirect('categoria_lista')
    return render(request, 'inventario/categoria_eliminar.html', {
        'categoria': categoria, 'total': categoria.productos.count()})