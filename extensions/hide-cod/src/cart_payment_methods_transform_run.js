// @ts-check

/**
 * @typedef {import("../generated/api").RunInput} RunInput
 * @typedef {import("../generated/api").FunctionRunResult} FunctionRunResult
 */

/**
 * @param {RunInput} input
 * @returns {FunctionRunResult}
 */
export function run(input) {
  // ১. সেফটি চেক
  if (!input || !input.cart || !input.cart.lines || !input.paymentMethods) {
    return { operations: [] };
  }

  const cartLines = input.cart.lines;
  if (cartLines.length === 0) {
    return { operations: [] };
  }

  // ২. কার্টের সবগুলো আইটেমই ইবুক কিনা চেক করা
  const isOnlyEbooks = cartLines.every(line => {
    const merchandise = line.merchandise;
    
    if (merchandise && merchandise.__typename === "ProductVariant") {
      const variantTitle = merchandise.title ? merchandise.title.toLowerCase() : "";
      const productTitle = merchandise.product && merchandise.product.title ? merchandise.product.title.toLowerCase() : "";
      
      return variantTitle.includes("ebook") || productTitle.includes("ebook");
    }
    return false;
  });

  // ৩. কার্টে শুধু ইবুক থাকলে চেকআউটের "Cash on Delivery (COD)" মেথডটি খুঁজে বের করে হাইড করা
  if (isOnlyEbooks) {
    const codMethod = input.paymentMethods.find(method => {
      const methodName = method.name ? method.name.toLowerCase() : "";
      // এটি 'cash on delivery' অথবা ব্র্যাকেটের ভেতরের 'cod' দুইটাই নিখুঁতভাবে ধরবে
      return methodName.includes("cash on delivery") || methodName.includes("cod");
    });

    if (codMethod && codMethod.id) {
      return {
        operations: [
          {
            paymentMethodHide: {
              paymentMethodId: codMethod.id
            }
          }
        ]
      };
    }
  }

  return { operations: [] };
}