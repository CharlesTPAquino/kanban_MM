import type { APIRoute } from 'astro';
import { ProductRepository } from '../../src/lib/repositories/product.repository';
import { initializeDatabase } from '../../src/lib/db';

// Inicializa o banco ao carregar o módulo
initializeDatabase().catch(error => {
  console.error('Failed to initialize database:', error);
});

function jsonResponse(data: any, status: number = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' }
  });
}

// GET /api/products - List all products
export const GET: APIRoute = async ({ url }) => {
  try {
    const products = await ProductRepository.findAll();

    // Convert dates to ISO strings for JSON
    const formattedProducts = products.map(product => ({
      id: product.id,
      name: product.name,
      batch: product.batch,
      quantity: product.quantity,
      op: product.op,
      manufactureDate: product.manufactureDate ? new Date(product.manufactureDate).toISOString() : null,
      expiryDate: new Date(product.expiryDate).toISOString(),
      information: product.information,
      notes: product.notes,
      status: product.status,
      createdAt: new Date(product.createdAt).toISOString(),
      updatedAt: new Date(product.updatedAt).toISOString(),
    }));

    return jsonResponse({
      success: true,
      data: {
        items: formattedProducts,
        total: formattedProducts.length,
        page: 1,
        limit: formattedProducts.length,
        totalPages: 1
      }
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return jsonResponse({
      success: false,
      error: 'Internal server error'
    }, 500);
  }
};

// POST /api/products - Create a new product
export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();

    // Basic validation
    if (!body.name || !body.batch || !body.quantity || !body.expiryDate) {
      return jsonResponse({
        success: false,
        error: 'Missing required fields: name, batch, quantity, expiryDate'
      }, 400);
    }

    // Create product
    const newProduct = await ProductRepository.create({
      name: body.name,
      batch: body.batch,
      quantity: body.quantity,
      op: body.op || null,
      manufactureDate: body.manufactureDate ? new Date(body.manufactureDate) : null,
      expiryDate: new Date(body.expiryDate),
      information: body.information || null,
      notes: body.notes || null,
      status: 'active'
    });

    // Format response
    const formattedProduct = {
      id: newProduct.id,
      name: newProduct.name,
      batch: newProduct.batch,
      quantity: newProduct.quantity,
      op: newProduct.op,
      manufactureDate: newProduct.manufactureDate ? new Date(newProduct.manufactureDate).toISOString() : null,
      expiryDate: new Date(newProduct.expiryDate).toISOString(),
      information: newProduct.information,
      notes: newProduct.notes,
      status: newProduct.status,
      createdAt: new Date(newProduct.createdAt).toISOString(),
      updatedAt: new Date(newProduct.updatedAt).toISOString(),
    };

    return jsonResponse({
      success: true,
      data: formattedProduct
    }, 201);
  } catch (error) {
    console.error('Error creating product:', error);
    return jsonResponse({
      success: false,
      error: 'Internal server error'
    }, 500);
  }
};
