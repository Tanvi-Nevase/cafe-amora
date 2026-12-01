
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  ShoppingBag,
  Star,
  Trash2,
  X,
  Plus,
  Minus,
} from "lucide-react";

import { supabase } from "../supabase";

const MENU_CACHE_KEY = "amora_menu_cache_v1";

const categories = [
  {
    name: "Pizza",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591",
  },
  {
    name: "Burgers",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd",
  },
  {
    name: "Sandwiches",
    image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af",
  },
  {
    name: "Momos",
    image: "https://images.unsplash.com/photo-1563245372-f21724e3856d",
  },
  {
    name: "Fries",
    image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877",
  },
  {
    name: "Starters",
    image: "https://images.unsplash.com/photo-1544025162-d76694265947",
  },
  {
    name: "Cold Coffee",
    image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735",
  },
];

const initialReviews = [
  { name: "Aarav", rating: 5, text: "Amazing food and great taste!" },
  { name: "Sneha", rating: 5, text: "Loved the pizza and friendly service." },
  { name: "Rahul", rating: 4, text: "Good food and nice experience." },
];

export default function Menu() {
  const [searchParams] = useSearchParams();
  const itemsSectionRef = useRef(null);

  const tableNumber = searchParams.get("table");

  const validTableNumber =
    tableNumber && /^[1-9][0-9]*$/.test(tableNumber)
      ? Number(tableNumber)
      : null;

  // LOAD CACHED MENU
  const [cachedMenu] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(MENU_CACHE_KEY)
      );

      return Array.isArray(saved) ? saved : null;
    } catch {
      return null;
    }
  });

  const [products, setProducts] = useState(cachedMenu || []);
  const [menuLoading, setMenuLoading] = useState(!cachedMenu);
  const [menuError, setMenuError] = useState("");

  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("cat") || "Pizza"
  );

  const [search, setSearch] = useState("");

  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("amora_cart")
      );

      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [reviews, setReviews] = useState(initialReviews);
  const [reviewName, setReviewName] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [message, setMessage] = useState("");

  // FETCH MENU FROM SUPABASE
  // Cached items show immediately; latest items load in background.

  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      try {
        const { data, error } = await supabase
          .from("menu_items")
          .select("*")
          .eq("is_available", true)
          .order("name");

        if (error) {
          throw error;
        }

        const formattedProducts = (data || []).map((item) => ({
          id: item.id,
          name: item.name,
          category: item.category,
          price: Number(item.price),
          veg: item.type === "Veg",
          image: item.image,
          rating: item.rating,
          popular: item.popular,
          customizable: item.customizable,
        }));

        if (!active) return;

        setProducts(formattedProducts);

        try {
          localStorage.setItem(
            MENU_CACHE_KEY,
            JSON.stringify(formattedProducts)
          );
        } catch (storageError) {
          console.warn("Menu cache could not be saved:", storageError);
        }

        setMenuError("");
      } catch (error) {
        console.error("Menu fetch error:", error.message);

        if (active && !cachedMenu) {
          setMenuError("Menu load nahi zala. Please refresh.");
        }
      } finally {
        if (active) {
          setMenuLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      active = false;
    };
  }, []);

  // SAVE CART

  useEffect(() => {
    localStorage.setItem(
      "amora_cart",
      JSON.stringify(cart)
    );
  }, [cart]);

  // CATEGORY FROM URL

  useEffect(() => {
    const category = searchParams.get("cat");

    if (
      category &&
      categories.some((item) => item.name === category)
    ) {
      setSelectedCategory(category);
    }
  }, [searchParams]);

  // FILTER PRODUCTS

  const visibleProducts = products.filter((product) => {
    const productCategory = (product.category || "")
      .trim()
      .toLowerCase();

    const currentCategory = selectedCategory
      .trim()
      .toLowerCase();

    const productName = (product.name || "").toLowerCase();
    const searchText = search.trim().toLowerCase();

    return (
      productCategory === currentCategory &&
      productName.includes(searchText)
    );
  });

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  // CATEGORY CLICK

  const handleCategoryClick = (category) => {
    setSelectedCategory(category);
    setSearch("");

    setTimeout(() => {
      itemsSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  // ADD TO CART

  const addToOrder = (product) => {
    setCart((previousCart) => {
      const existing = previousCart.find(
        (item) => item.id === product.id
      );

      if (existing) {
        return previousCart.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
              }
            : item
        );
      }

      return [
        ...previousCart,
        { ...product, quantity: 1 },
      ];
    });

    setIsCartOpen(true);
    setMessage("");
  };

  // UPDATE QUANTITY

  const updateQuantity = (id, change) => {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item.id === id
            ? {
                ...item,
                quantity: item.quantity + change,
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // REMOVE FROM CART

  const removeFromCart = (id) => {
    setCart((previousCart) =>
      previousCart.filter((item) => item.id !== id)
    );
  };

  // CUSTOMER REVIEW

  const submitReview = (event) => {
    event.preventDefault();

    if (!reviewName.trim() || !reviewText.trim()) {
      setMessage("Please enter your name and review.");
      return;
    }

    setReviews((previous) => [
      {
        name: reviewName,
        text: reviewText,
        rating: reviewRating,
      },
      ...previous,
    ]);

    setReviewName("");
    setReviewText("");
    setReviewRating(5);
    setMessage("Thank you for your review!");
  };

  return (
    <div className="menu-page">

      {/* HEADER */}

      <header className="menu-topbar">
        <Link to="/" className="menu-brand">
          <span className="brand-mark">CA</span>
          <span>CAFE AMORA</span>
        </Link>

        <div className="menu-top-actions">
          <Link to="/" className="menu-home-link">
            <ArrowLeft size={17} /> Home
          </Link>

          <button
            type="button"
            className="menu-cart-count"
            onClick={() => setIsCartOpen(true)}
          >
            <ShoppingBag size={19} />
            Cart ({cartCount})
          </button>
        </div>
      </header>

      {/* TABLE NUMBER */}

      {validTableNumber && (
        <div className="table-number-banner">
          <span>YOUR TABLE</span>
          <strong>Table {validTableNumber}</strong>
        </div>
      )}

      {/* MENU INTRO */}

      <section className="menu-intro">
        <span className="menu-eyebrow">
          FRESHLY MADE FOR YOU
        </span>

        <h1>Explore Our Menu</h1>

        <p>
          Good food, great taste and beautiful moments.
        </p>
      </section>

      {/* CATEGORIES */}

      <section className="menu-category-section">
        <div className="menu-section-heading">
          <h2>Choose Your Favourite</h2>
          <p>Explore our delicious food categories</p>
        </div>

        <div className="menu-category-grid">
          {categories.map((category) => (
            <button
              type="button"
              key={category.name}
              className={`menu-category-card ${
                selectedCategory === category.name
                  ? "active"
                  : ""
              }`}
              onClick={() =>
                handleCategoryClick(category.name)
              }
            >
              <img
                src={category.image}
                alt={category.name}
                loading="lazy"
              />

              <span>{category.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* PRODUCTS */}

      <section
        className="menu-items-section"
        ref={itemsSectionRef}
      >
        <div className="menu-items-heading">
          <div>
            <span className="menu-eyebrow">
              OUR DELICIOUS COLLECTION
            </span>

            <h2>{selectedCategory}</h2>
          </div>

          <div className="menu-search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search food..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />
          </div>
        </div>

        {menuLoading && (
          <p className="menu-no-products">
            Loading menu...
          </p>
        )}

        {menuError && (
          <p className="menu-no-products">
            {menuError}
          </p>
        )}

        {!menuLoading && !menuError && (
          <div className="menu-product-grid">
            {visibleProducts.length > 0 ? (
              visibleProducts.map((product) => (
                <div
                  className="menu-product-card"
                  key={product.id}
                >
                  <div className="menu-product-image">
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                    />
                  </div>

                  <div className="menu-product-info">
                    <div className="menu-product-name">
                      <span
                        className={`food-dot ${
                          product.veg ? "veg" : "nonveg"
                        }`}
                      />

                      <h3>{product.name}</h3>
                    </div>

                    <div className="menu-product-bottom">
                      <strong>₹{product.price}</strong>

                      <button
                        type="button"
                        onClick={() =>
                          addToOrder(product)
                        }
                      >
                        Order +
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="menu-no-products">
                No items found.
              </p>
            )}
          </div>
        )}
      </section>

      {/* REVIEWS */}

      <section className="menu-reviews-section">
        <div className="menu-review-heading">
          <span className="menu-eyebrow">
            CUSTOMER LOVE
          </span>

          <h2>What Our Customers Say</h2>
        </div>

        <div className="menu-review-grid">
          {reviews.map((review, index) => (
            <div
              className="menu-review-card"
              key={index}
            >
              <div className="review-stars">
                {Array.from({
                  length: review.rating,
                }).map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    fill="currentColor"
                  />
                ))}
              </div>

              <p>"{review.text}"</p>
              <strong>{review.name}</strong>
            </div>
          ))}
        </div>

        <form
          className="menu-review-form"
          onSubmit={submitReview}
        >
          <h3>Share Your Experience</h3>

          <input
            type="text"
            placeholder="Your name"
            value={reviewName}
            onChange={(event) =>
              setReviewName(event.target.value)
            }
          />

          <select
            value={reviewRating}
            onChange={(event) =>
              setReviewRating(
                Number(event.target.value)
              )
            }
          >
            <option value={5}>5 Stars</option>
            <option value={4}>4 Stars</option>
            <option value={3}>3 Stars</option>
            <option value={2}>2 Stars</option>
            <option value={1}>1 Star</option>
          </select>

          <textarea
            placeholder="Write your review..."
            value={reviewText}
            onChange={(event) =>
              setReviewText(event.target.value)
            }
          />

          <button type="submit">
            Submit Review
          </button>

          {message && <p>{message}</p>}
        </form>
      </section>

      {/* FOOTER */}

      <footer className="menu-footer">
        <h3>CAFE AMORA</h3>
        <p>Good Food. Great Moments.</p>
        <p>Shirwal, Maharashtra</p>
        <p>Call: 7400316537</p>
        <p>Instagram: @cafe_amora_shirwal</p>
      </footer>

      {/* MINI CART */}

      {cartCount > 0 && (
        <>
          <div className="mini-cart-bar">
            <div className="mini-cart-info">
              <ShoppingBag size={21} />

              <div>
                <strong>
                  {cartCount} Items Added
                </strong>

                <span>
                  ₹{cartTotal} Total Amount
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                setIsCartOpen(!isCartOpen)
              }
            >
              {isCartOpen ? "Close" : "View Cart"}
            </button>
          </div>

          {isCartOpen && (
            <div className="mini-cart-panel">
              <div className="mini-cart-panel-heading">
                <h3>Your Order</h3>

                <button
                  type="button"
                  onClick={() =>
                    setIsCartOpen(false)
                  }
                >
                  <X size={20} />
                </button>
              </div>

              {cart.map((item) => (
                <div
                  className="mini-cart-item"
                  key={item.id}
                >
                  <div>
                    <strong>{item.name}</strong>

                    <span>
                      ₹{item.price * item.quantity}
                    </span>
                  </div>

                  <div className="cart-quantity">
                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.id, -1)
                      }
                    >
                      <Minus size={14} />
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(item.id, 1)
                      }
                    >
                      <Plus size={14} />
                    </button>

                    <button
                      type="button"
                      className="cart-delete"
                      onClick={() =>
                        removeFromCart(item.id)
                      }
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}

              <div className="mini-cart-total">
                <strong>
                  Total: ₹{cartTotal}
                </strong>

                <button
                  type="button"
                  onClick={() =>
                    setIsCartOpen(false)
                  }
                >
                  Continue Ordering
                </button>

                <Link
                  to={`/checkout${window.location.search}`}
                  className="mini-proceed-btn"
                >
                  Proceed to Order →
                </Link>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
