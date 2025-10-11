import { i as initializeDatabase, P as ProductRepository } from '../../chunks/product.repository_CTf6nD80.mjs';
export { renderers } from '../../renderers.mjs';

initializeDatabase().catch((error) => {
  console.error("Failed to initialize database:", error);
});
function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" }
  });
}
const GET = async ({ url }) => {
  try {
    const products = await ProductRepository.findAll();
    const formattedProducts = products.map((product) => ({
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
      updatedAt: new Date(product.updatedAt).toISOString()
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
    console.error("Error fetching products:", error);
    return jsonResponse({
      success: false,
      error: "Internal server error"
    }, 500);
  }
};
const POST = async ({ request }) => {
  try {
    const body = await request.json();
    if (!body.name || !body.batch || !body.quantity || !body.expiryDate) {
      return jsonResponse({
        success: false,
        error: "Missing required fields: name, batch, quantity, expiryDate"
      }, 400);
    }
    const newProduct = await ProductRepository.create({
      name: body.name,
      batch: body.batch,
      quantity: body.quantity,
      op: body.op || null,
      manufactureDate: body.manufactureDate ? new Date(body.manufactureDate) : null,
      expiryDate: new Date(body.expiryDate),
      information: body.information || null,
      notes: body.notes || null,
      status: "active"
    });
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
      updatedAt: new Date(newProduct.updatedAt).toISOString()
    };
    return jsonResponse({
      success: true,
      data: formattedProduct
    }, 201);
  } catch (error) {
    console.error("Error creating product:", error);
    return jsonResponse({
      success: false,
      error: "Internal server error"
    }, 500);
  }
};

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  GET,
  POST
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
