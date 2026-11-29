
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Camera,
  MapPin,
  Phone,
  Clock,
  Coffee,
  Utensils,
  ShoppingBag,
} from "lucide-react";

const categories = [
  {
    name: "Pizza",
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700",
  },
  {
    name: "Burgers",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=700",
  },
  {
    name: "Coffee",
    image:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700",
  },
  {
    name: "Momos",
    image:
      "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=700",
  },
  {
    name: "Sandwiches",
    image:
      "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=700",
  },
  {
    name: "Fries",
    image:
      "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=700",
  },
];

const bestSellers = [
  {
    name: "Margherita Pizza",
    category: "PIZZA",
    price: 110,
    image:
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=700",
  },
  {
    name: "Classic Veg Burger",
    category: "BURGER",
    price: 80,
    image:
      "https://images.unsplash.com/photo-1550547660-d9450f859349?w=700",
  },
  {
    name: "Veg Momos",
    category: "MOMOS",
    price: 70,
    image:
      "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=700",
  },
];

export default function Home() {
  return (
    <div className="home-page">
      <nav className="navbar">
        <Link to="/" className="brand">
          <span className="brand-icon">CA</span>
          <span>
            <strong>CAFE AMORA</strong>
            <small>COFFEE · FOOD · MOMENTS</small>
          </span>
        </Link>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#categories">Menu</a>
          <a href="#bestsellers">Best Sellers</a>
          <a href="#about">About</a>
        </div>

        <Link to="/menu" className="nav-order">
          <ShoppingBag size={17} />
          Order Now
        </Link>
      </nav>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="eyebrow">
              <Coffee size={16} /> YOUR HAPPY PLACE
            </span>

            <h1>
              Good Food.
              <br />
              <span>Great</span> Moments.
            </h1>

            <p>
              Delicious bites, refreshing coffee and beautiful
              moments. Welcome to your favourite corner of happiness.
            </p>

            <div className="hero-actions">
              <Link to="/menu" className="primary-btn">
                Explore Menu <ArrowRight size={18} />
              </Link>
              <a href="#about" className="secondary-btn">
                Discover Us
              </a>
            </div>

            <div className="hero-note">
              <span>✦</span> Made with love, served with happiness.
            </div>
          </div>

          <div className="hero-image">
            <img
              src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200"
              alt="Beautiful cafe dining experience"
            />
            <div className="floating-card">
              <span>☕</span>
              <div>
                <strong>Freshly Made</strong>
                <small>Every single day</small>
              </div>
            </div>
          </div>
        </section>

        <section className="category-section" id="categories">
          <div className="section-heading">
            <div>
              <span className="eyebrow">WHAT ARE YOU CRAVING?</span>
              <h2>Explore Our Menu</h2>
            </div>
            <Link to="/menu" className="text-link">
              View Full Menu <ArrowRight size={17} />
            </Link>
          </div>

          <div className="category-grid">
            {categories.map((category) => (
              <Link
                to={`/menu?cat=${encodeURIComponent(category.name)}`}
                className="category-card"
                key={category.name}
              >
                <img src={category.image} alt={category.name} />
                <div className="category-overlay">
                  <h3>{category.name}</h3>
                  <span>
                    Explore <ArrowRight size={15} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="bestseller-section" id="bestsellers">
          <div className="section-heading">
            <div>
              <span className="eyebrow">CUSTOMER FAVOURITES</span>
              <h2>Our Best Sellers</h2>
            </div>
            <Link to="/menu" className="text-link">
              See All <ArrowRight size={17} />
            </Link>
          </div>

          <div className="bestseller-grid">
            {bestSellers.map((item) => (
              <article className="food-card" key={item.name}>
                <div className="food-image">
                  <img src={item.image} alt={item.name} />
                  <span className="popular-tag">BESTSELLER</span>
                </div>
                <div className="food-info">
                  <span>{item.category}</span>
                  <h3>{item.name}</h3>
                  <div className="food-bottom">
                    <strong>₹{item.price}</strong>
                    <Link to="/menu" aria-label={`Order ${item.name}`}>
                      <ArrowRight size={18} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="about-section" id="about">
          <div className="about-image">
            <img
              src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=1000"
              alt="Cafe Amora cafe atmosphere"
            />
          </div>

          <div className="about-content">
            <span className="eyebrow">A LITTLE ABOUT US</span>
            <h2>More Than Just A Café.</h2>
            <p>
              At Cafe Amora, every cup, every bite and every
              moment is made special. Come for the food, stay
              for the feeling.
            </p>

            <div className="about-detail">
              <MapPin size={19} />
              <span>Shirwal, Maharashtra</span>
            </div>
            <div className="about-detail">
              <Clock size={19} />
              <span>Freshly prepared with love</span>
            </div>

            <Link to="/menu" className="primary-btn">
              Order Your Favourite <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-brand">
          <h2>CAFE AMORA</h2>
          <p>Good food. Great moments. Always.</p>
        </div>

        <div className="footer-contact">
          <a href="https://www.google.com/maps/search/?api=1&query=Shirwal+Maharashtra">
            <MapPin size={16} /> Shirwal, Maharashtra
          </a>
          <a href="tel:7400316537">
            <Phone size={16} /> 7400316537
          </a>
          <a
            href="https://instagram.com/cafe_amora_shirwal"
            target="_blank"
            rel="noreferrer"
          >
            <Camera size={16} /> @cafe_amora_shirwal
          </a>
        </div>

        <div className="footer-bottom">
          © {new Date().getFullYear()} Cafe Amora. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
