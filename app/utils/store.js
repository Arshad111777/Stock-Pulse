let lowStockItems = [];

export function addLowStock(item) {
  lowStockItems.push(item);
}

export function getLowStock() {
  return lowStockItems;
}