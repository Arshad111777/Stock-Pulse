let lowStockItems = [];

export function addLowStock(item) {
  const index = lowStockItems.findIndex(i => i.id === item.id);

  if (item.stock < 5) {
    if (index !== -1) {
      // update existing item
      lowStockItems[index] = item;
    } else {
      // add new item
      lowStockItems.push(item);
    }
  } else {
    // ❗ stock normal ho gaya → remove from list
    lowStockItems = lowStockItems.filter(i => i.id !== item.id);
  }
}

export function getLowStock() {
  return lowStockItems;
}



// * Old CodeBase for reference, not used in the current implementation
// let lowStockItems = [];

// export function addLowStock(item) {
//   lowStockItems.push(item);
// }

// export function getLowStock() {
//   return lowStockItems;
// }