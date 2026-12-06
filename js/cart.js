/* =========================================================
   Cart state, quantities and LocalStorage
   Preserves the existing storage key ("harly_cart") and product prices.
   ========================================================= */

const Cart = (() => {
  const STORAGE_KEY = "harly_cart";
  const MAX_QUANTITY = 99;
  const listeners = [];

  const findProduct = (id) => PRODUCTS.find((product) => product.id === id);

  function persist(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.warn("Unable to save the cart in this browser:", error);
    }
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];

      return parsed.reduce((items, entry) => {
        if (!entry || typeof entry !== "object") return items;

        const id = Number(entry.id);
        const quantity = Math.floor(Number(entry.quantity));
        if (!Number.isInteger(id) || !findProduct(id)) return items;
        if (!Number.isFinite(quantity) || quantity < 1) return items;

        const existing = items.find((item) => item.id === id);
        if (existing) {
          existing.quantity = Math.min(MAX_QUANTITY, existing.quantity + quantity);
        } else {
          items.push({ id, quantity: Math.min(MAX_QUANTITY, quantity) });
        }
        return items;
      }, []);
    } catch (error) {
      console.warn("Unable to load the saved cart:", error);
      return [];
    }
  }

  function notify() {
    listeners.forEach((listener) => listener());
  }

  function increment(id) {
    id = Number(id);
    if (!Number.isInteger(id) || !findProduct(id)) return;

    const item = this.items.find((entry) => entry.id === id);
    if (item) {
      item.quantity = Math.min(MAX_QUANTITY, item.quantity + 1);
    } else {
      this.items.push({ id, quantity: 1 });
    }

    persist(this.items);
    notify();
  }

  return {
    items: load(),

    subscribe(listener) {
      if (typeof listener === "function") listeners.push(listener);
    },

    add(id) {
      increment.call(this, id);
    },

    increase(id) {
      increment.call(this, id);
    },

    decrease(id) {
      id = Number(id);
      const item = this.items.find((entry) => entry.id === id);
      if (!item) return;

      if (item.quantity <= 1) {
        this.remove(id);
        return;
      }

      item.quantity -= 1;
      persist(this.items);
      notify();
    },

    remove(id) {
      id = Number(id);
      const nextItems = this.items.filter((entry) => entry.id !== id);
      if (nextItems.length === this.items.length) return;

      this.items = nextItems;
      persist(this.items);
      notify();
    },

    clear() {
      if (!this.items.length) return;
      this.items = [];
      persist(this.items);
      notify();
    },

    count() {
      return this.items.reduce((sum, item) => sum + item.quantity, 0);
    },

    total() {
      return this.items.reduce((sum, item) => {
        const product = findProduct(item.id);
        return product ? sum + product.price * item.quantity : sum;
      }, 0);
    }
  };
})();
