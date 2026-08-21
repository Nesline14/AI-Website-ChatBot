"""
Flask REST API Entry Point for Render & Local Execution
"""
import os
import re
from datetime import datetime
from dotenv import load_dotenv
from flask import Flask, request, jsonify, render_template
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS

load_dotenv()

# Initialize Database
db = SQLAlchemy()

class Product(db.Model):
    __tablename__ = "products"
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(150), nullable=False, index=True)
    description = db.Column(db.Text, nullable=True)
    price = db.Column(db.Float, nullable=False, default=0.0)
    category = db.Column(db.String(80), nullable=False, default="General", index=True)
    stock = db.Column(db.Integer, nullable=False, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "description": self.description or "",
            "price": round(self.price, 2),
            "category": self.category,
            "stock": self.stock,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None
        }

def create_app():
    app = Flask(__name__)
    
    # Base directory for absolute paths
    basedir = os.path.abspath(os.path.dirname(__file__))
    instance_dir = os.path.join(basedir, "instance")
    os.makedirs(instance_dir, exist_ok=True)
    default_sqlite_path = os.path.join(instance_dir, "database.db")

    database_url = os.environ.get("DATABASE_URL")
    if not database_url:
        database_url = f"sqlite:///{default_sqlite_path}"
    elif database_url.startswith("postgres://"):
        database_url = database_url.replace("postgres://", "postgresql://", 1)

    app.config["SQLALCHEMY_DATABASE_URI"] = database_url
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "dev-secret-key-change-in-production")
    app.config["JSON_SORT_KEYS"] = False

    db.init_app(app)

    allowed_origins_env = os.environ.get("ALLOWED_ORIGINS", "*")
    if allowed_origins_env and allowed_origins_env != "*":
        allowed_origins = [origin.strip() for origin in allowed_origins_env.split(",") if origin.strip()]
    else:
        allowed_origins = "*"

    CORS(app, resources={r"/api/*": {"origins": allowed_origins, "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"], "allow_headers": ["Content-Type", "Authorization", "Accept"]}})

    with app.app_context():
        os.makedirs(app.instance_path, exist_ok=True)
        db.create_all()
        if Product.query.count() == 0:
            sample_products = [
                Product(name="MacBook Pro 16-inch M3", description="High performance workstation laptop.", category="Electronics", price=2499.00, stock=12),
                Product(name="Keychron Q1 Mechanical Keyboard", description="Custom mechanical keyboard.", category="Electronics", price=199.50, stock=25),
                Product(name="Logitech MX Master 3S Mouse", description="Ergonomic wireless mouse.", category="Accessories", price=99.99, stock=40),
                Product(name="Dell UltraSharp 27 4K Monitor", description="Color-accurate IPS display.", category="Electronics", price=580.00, stock=8),
                Product(name="Bose QuietComfort Ultra Headphones", description="Noise-cancelling wireless Bluetooth headphones.", category="Audio", price=379.00, stock=15),
                Product(name="Herman Miller Ergonomic Desk Chair", description="Posture-support mesh executive chair.", category="Furniture", price=1250.00, stock=4)
            ]
            db.session.bulk_save_objects(sample_products)
            db.session.commit()

    @app.route("/")
    def index():
        return jsonify({
            "service": "Python REST API Backend",
            "status": "healthy",
            "endpoints": [
                "GET /api/health",
                "GET /api/products",
                "GET /api/products/<id>",
                "POST /api/products",
                "PUT /api/products/<id>",
                "DELETE /api/products/<id>"
            ]
        })

    @app.route("/api/health", methods=["GET"])
    def health_check():
        return jsonify({
            "status": "success",
            "message": "API is running smoothly on Render",
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "database": "connected"
        }), 200

    @app.route("/api/products", methods=["GET"])
    def get_products():
        category_filter = request.args.get("category", "").strip()
        search_query = request.args.get("search", "").strip()
        query = Product.query
        if category_filter:
            query = query.filter(Product.category.ilike(f"%{category_filter}%"))
        if search_query:
            query = query.filter((Product.name.ilike(f"%{search_query}%")) | (Product.description.ilike(f"%{search_query}%")))
        products = query.order_by(Product.id.asc()).all()
        return jsonify({
            "success": True,
            "count": len(products),
            "data": [p.to_dict() for p in products]
        }), 200

    @app.route("/api/products/<int:product_id>", methods=["GET"])
    def get_product(product_id):
        product = db.session.get(Product, product_id)
        if not product:
            return jsonify({"success": False, "message": f"Product with ID {product_id} not found", "data": None}), 404
        return jsonify({"success": True, "data": product.to_dict()}), 200

    @app.route("/api/products", methods=["POST"])
    def create_product():
        data = request.get_json() or {}
        name = str(data.get("name", "")).strip()
        if not name:
            return jsonify({"success": False, "message": "Product name is required", "data": None}), 400
        try:
            price = float(data.get("price", 0.0))
            stock = int(data.get("stock", 0))
        except (ValueError, TypeError):
            return jsonify({"success": False, "message": "Invalid price or stock", "data": None}), 400

        product = Product(
            name=name,
            description=str(data.get("description", "")).strip(),
            category=str(data.get("category", "General")).strip() or "General",
            price=price,
            stock=stock
        )
        db.session.add(product)
        db.session.commit()
        return jsonify({"success": True, "message": "Product created successfully", "data": product.to_dict()}), 201

    @app.route("/api/products/<int:product_id>", methods=["PUT"])
    def update_product(product_id):
        product = db.session.get(Product, product_id)
        if not product:
            return jsonify({"success": False, "message": f"Product with ID {product_id} not found", "data": None}), 404
        data = request.get_json() or {}
        if "name" in data:
            product.name = str(data["name"]).strip()
        if "description" in data:
            product.description = str(data["description"]).strip()
        if "category" in data:
            product.category = str(data["category"]).strip()
        if "price" in data:
            product.price = float(data["price"])
        if "stock" in data:
            product.stock = int(data["stock"])
        db.session.commit()
        return jsonify({"success": True, "message": f"Product {product_id} updated", "data": product.to_dict()}), 200

    @app.route("/api/products/<int:product_id>", methods=["DELETE"])
    def delete_product(product_id):
        product = db.session.get(Product, product_id)
        if not product:
            return jsonify({"success": False, "message": f"Product with ID {product_id} not found", "data": None}), 404
        db.session.delete(product)
        db.session.commit()
        return jsonify({"success": True, "message": f"Product {product_id} deleted"}), 200

    return app

# WSGI application callable for Gunicorn: gunicorn app:app
app = create_app()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)
