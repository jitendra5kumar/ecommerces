import Product from '@/models/Product';

/** Puts quantities back on the shelf. */
export async function releaseStock(items) {
  for (const item of items) {
    await Product.updateOne({ _id: item.productId }, { $inc: { stock: item.quantity } });
  }
}

/**
 * Takes stock for every item or for none. Each decrement is conditional, so two shoppers can never
 * both buy the last unit. Returns the item that ran out, or null on success.
 */
export async function reserveStock(items) {
  const reserved = [];
  for (const item of items) {
    const res = await Product.updateOne(
      { _id: item.productId, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } }
    );
    if (res.modifiedCount !== 1) {
      await releaseStock(reserved);
      return item;
    }
    reserved.push(item);
  }
  return null;
}
