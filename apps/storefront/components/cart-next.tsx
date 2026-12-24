export function CartNext({ enabled }: { enabled: boolean }) {
  return (
    <div className="cartNext">
      <p>Delivery charges will be confirmed at checkout.</p>
      {enabled ? (
        <a className="addToCartButton" href="/checkout">Continue to checkout</a>
      ) : (
        <button type="button" className="addToCartButton" disabled>Continue to checkout</button>
      )}
    </div>
  );
}
