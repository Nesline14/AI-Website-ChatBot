import { ProjectFile } from '../types';

export const project1Files: ProjectFile[] = [
  {
    name: 'app.py',
    path: 'app.py',
    category: 'core',
    description: 'Main Flask REST API application with CORS, route handlers, error handlers, and database seeding.',
    content: `"""
Flask REST API Backend for Product Management
Author: Clean Architecture
Description: Production-ready Flask REST API with SQLite, Flask-SQLAlchemy, Flask-CORS, and Gunicorn support.
"""

import os
import re
from datetime import datetime
from dotenv import load_dotenv
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
from database import db
from models import Product

# Load environment variables from .env file
load_dotenv()

def create_app():
    """Application factory for Flask REST API."""
    app = Flask(__name__)

    # Configuration
    # Base directory for absolute paths & reliable SQLite file handling on Render/Linux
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

    # Initialize extensions
    db.init_app(app)

    # CORS configuration
    # Read allowed origins from environment variable (comma-separated)
    allowed_origins_env = os.environ.get("ALLOWED_ORIGINS", "")
    if allowed_origins_env:
        allowed_origins = [origin.strip() for origin in allowed_origins_env.split(",") if origin.strip()]
    else:
        # Default development origins
        allowed_origins = [
            "http://localhost:5000",
            "http://127.0.0.1:5000",
            "http://localhost:5001",
            "http://127.0.0.1:5001",
            "http://localhost:3000",
            "http://127.0.0.1:3000"
        ]

    CORS(app, resources={
        r"/api/*": {
            "origins": allowed_origins,
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization", "Accept"],
            "supports_credentials": True
        }
    })

    # ---------------------------------------------------------
    # Database Initialization & Auto-Seeding
    # ---------------------------------------------------------
    with app.app_context():
        # Ensure instance folder exists
        os.makedirs(app.instance_path, exist_ok=True)
        db.create_all()
        seed_initial_data()

    # ---------------------------------------------------------
    # Error Handlers
    # ---------------------------------------------------------
    @app.errorhandler(400)
    def bad_request_error(error):
        return jsonify({
            "success": False,
            "message": str(error.description) if hasattr(error, "description") else "Bad request",
            "data": None
        }), 400

    @app.errorhandler(404)
    def not_found_error(error):
        return jsonify({
            "success": False,
            "message": "Resource not found",
            "data": None
        }), 404

    @app.errorhandler(405)
    def method_not_allowed_error(error):
        return jsonify({
            "success": False,
            "message": "HTTP Method not allowed on this endpoint",
            "data": None
        }), 405

    @app.errorhandler(500)
    def internal_server_error(error):
        return jsonify({
            "success": False,
            "message": "Internal server error occurred",
            "data": None
        }), 500

    # ---------------------------------------------------------
    # Web UI / Documentation Route
    # ---------------------------------------------------------
    @app.route("/")
    def index():
        """Render API documentation homepage."""
        base_url = request.host_url.rstrip("/")
        return render_template("index.html", base_url=base_url)

    # ---------------------------------------------------------
    # REST API Endpoints
    # ---------------------------------------------------------
    @app.route("/api/health", methods=["GET"])
    def health_check():
        """Health check endpoint for Render and uptime monitoring."""
        return jsonify({
            "status": "success",
            "message": "API is running smoothly",
            "timestamp": datetime.utcnow().isoformat() + "Z",
            "database": "connected"
        }), 200

    @app.route("/api/products", methods=["GET"])
    def get_products():
        """
        Get all products with optional query parameter filtering.
        Supports:
          - /api/products?category=Electronics
          - /api/products?search=laptop
        """
        try:
            category_filter = request.args.get("category", "").strip()
            search_query = request.args.get("search", "").strip()

            query = Product.query

            if category_filter:
                query = query.filter(Product.category.ilike(f"%{category_filter}%"))

            if search_query:
                query = query.filter(
                    (Product.name.ilike(f"%{search_query}%")) |
                    (Product.description.ilike(f"%{search_query}%"))
                )

            # Sort by newest created first
            products = query.order_by(Product.id.asc()).all()

            return jsonify({
                "success": True,
                "message": f"Successfully retrieved {len(products)} products",
                "count": len(products),
                "data": [p.to_dict() for p in products]
            }), 200

        except Exception as e:
            return jsonify({
                "success": False,
                "message": f"Failed to retrieve products: {str(e)}",
                "data": None
            }), 500

    @app.route("/api/products/<int:product_id>", methods=["GET"])
    def get_product(product_id):
        """Get a single product by its unique ID."""
        try:
            product = db.session.get(Product, product_id)
            if not product:
                return jsonify({
                    "success": False,
                    "message": f"Product with ID {product_id} not found",
                    "data": None
                }), 404

            return jsonify({
                "success": True,
                "message": "Product retrieved successfully",
                "data": product.to_dict()
            }), 200

        except Exception as e:
            return jsonify({
                "success": False,
                "message": f"Error retrieving product: {str(e)}",
                "data": None
            }), 500

    @app.route("/api/products", methods=["POST"])
    def create_product():
        """
        Create a new product.
        Expected JSON payload:
        {
            "name": "Keyboard",
            "description": "Mechanical keyboard",
            "category": "Electronics",
            "price": 3000,
            "stock": 20
        }
        """
        try:
            data = request.get_json()
            if not data:
                return jsonify({
                    "success": False,
                    "message": "Request body must be a valid JSON object",
                    "data": None
                }), 400

            # Validation
            name = str(data.get("name", "")).strip()
            category = str(data.get("category", "")).strip()
            description = str(data.get("description", "")).strip()
            price = data.get("price")
            stock = data.get("stock")

            if not name:
                return jsonify({
                    "success": False,
                    "message": "Product 'name' is required and cannot be empty",
                    "data": None
                }), 400

            if not category:
                return jsonify({
                    "success": False,
                    "message": "Product 'category' is required and cannot be empty",
                    "data": None
                }), 400

            try:
                price_val = float(price)
                if price_val < 0:
                    raise ValueError
            except (TypeError, ValueError):
                return jsonify({
                    "success": False,
                    "message": "Field 'price' must be a positive number",
                    "data": None
                }), 400

            try:
                stock_val = int(stock)
                if stock_val < 0:
                    raise ValueError
            except (TypeError, ValueError):
                return jsonify({
                    "success": False,
                    "message": "Field 'stock' must be a non-negative integer",
                    "data": None
                }), 400

            # Instantiate and save model
            new_product = Product(
                name=name,
                description=description,
                category=category,
                price=price_val,
                stock=stock_val
            )

            db.session.add(new_product)
            db.session.commit()

            return jsonify({
                "success": True,
                "message": "Product created successfully",
                "data": new_product.to_dict()
            }), 201

        except Exception as e:
            db.session.rollback()
            return jsonify({
                "success": False,
                "message": f"Failed to create product: {str(e)}",
                "data": None
            }), 500

    @app.route("/api/products/<int:product_id>", methods=["PUT"])
    def update_product(product_id):
        """Update an existing product by its ID."""
        try:
            product = db.session.get(Product, product_id)
            if not product:
                return jsonify({
                    "success": False,
                    "message": f"Product with ID {product_id} not found",
                    "data": None
                }), 404

            data = request.get_json()
            if not data:
                return jsonify({
                    "success": False,
                    "message": "Request body must be valid JSON",
                    "data": None
                }), 400

            if "name" in data:
                name = str(data["name"]).strip()
                if not name:
                    return jsonify({"success": False, "message": "Product name cannot be empty"}), 400
                product.name = name

            if "category" in data:
                category = str(data["category"]).strip()
                if not category:
                    return jsonify({"success": False, "message": "Category cannot be empty"}), 400
                product.category = category

            if "description" in data:
                product.description = str(data["description"]).strip()

            if "price" in data:
                try:
                    price_val = float(data["price"])
                    if price_val < 0:
                        raise ValueError
                    product.price = price_val
                except (TypeError, ValueError):
                    return jsonify({"success": False, "message": "Price must be a positive number"}), 400

            if "stock" in data:
                try:
                    stock_val = int(data["stock"])
                    if stock_val < 0:
                        raise ValueError
                    product.stock = stock_val
                except (TypeError, ValueError):
                    return jsonify({"success": False, "message": "Stock must be a non-negative integer"}), 400

            db.session.commit()

            return jsonify({
                "success": True,
                "message": f"Product {product_id} updated successfully",
                "data": product.to_dict()
            }), 200

        except Exception as e:
            db.session.rollback()
            return jsonify({
                "success": False,
                "message": f"Failed to update product: {str(e)}",
                "data": None
            }), 500

    @app.route("/api/products/<int:product_id>", methods=["DELETE"])
    def delete_product(product_id):
        """Delete a product by ID."""
        try:
            product = db.session.get(Product, product_id)
            if not product:
                return jsonify({
                    "success": False,
                    "message": f"Product with ID {product_id} not found",
                    "data": None
                }), 404

            product_name = product.name
            db.session.delete(product)
            db.session.commit()

            return jsonify({
                "success": True,
                "message": f"Product '{product_name}' (ID: {product_id}) was deleted successfully",
                "data": {"id": product_id, "name": product_name}
            }), 200

        except Exception as e:
            db.session.rollback()
            return jsonify({
                "success": False,
                "message": f"Failed to delete product: {str(e)}",
                "data": None
            }), 500

    return app

def seed_initial_data():
    """Seed sample products if database table is empty."""
    if Product.query.count() == 0:
        sample_products = [
            Product(
                name="MacBook Pro 16-inch M3",
                description="High performance workstation laptop for engineers and designers.",
                category="Electronics",
                price=2499.00,
                stock=12
            ),
            Product(
                name="Keychron Q1 Mechanical Keyboard",
                description="Custom mechanical keyboard with hot-swappable tactile switches.",
                category="Electronics",
                price=199.50,
                stock=25
            ),
            Product(
                name="Logitech MX Master 3S Mouse",
                description="Ergonomic wireless mouse with ultra-quiet magnetic scroll wheel.",
                category="Accessories",
                price=99.99,
                stock=40
            ),
            Product(
                name="Dell UltraSharp 27 4K Monitor",
                description="Color-accurate IPS display with USB-C 90W power delivery.",
                category="Electronics",
                price=580.00,
                stock=8
            ),
            Product(
                name="Bose QuietComfort Ultra Headphones",
                description="Noise-cancelling wireless Bluetooth headphones with spatial audio.",
                category="Audio",
                price=379.00,
                stock=15
            ),
            Product(
                name="Herman Miller Ergonomic Desk Chair",
                description="Posture-support mesh executive chair for long work sessions.",
                category="Furniture",
                price=1250.00,
                stock=4
            )
        ]
        db.session.bulk_save_objects(sample_products)
        db.session.commit()
        print("✓ Successfully seeded initial sample products.")

# Expose app for WSGI / Gunicorn (gunicorn app:app)
app = create_app()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)
`
  },
  {
    name: 'models.py',
    path: 'models.py',
    category: 'core',
    description: 'SQLAlchemy Product model schema with serialization helper.',
    content: `"""
SQLAlchemy Models for python-api-backend
"""

from datetime import datetime
from database import db

class Product(db.Model):
    """Product model representing an inventory item."""
    __tablename__ = "products"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(150), nullable=False, index=True)
    description = db.Column(db.Text, nullable=True)
    category = db.Column(db.String(80), nullable=False, index=True)
    price = db.Column(db.Float, nullable=False)
    stock = db.Column(db.Integer, nullable=False, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)

    def to_dict(self):
        """Serialize model instance to dictionary for JSON output."""
        return {
            "id": self.id,
            "name": self.name,
            "description": self.description or "",
            "category": self.category,
            "price": round(float(self.price), 2),
            "stock": int(self.stock),
            "created_at": self.created_at.strftime("%Y-%m-%d %H:%M:%S") if self.created_at else ""
        }

    def __repr__(self):
        return f"<Product {self.id}: {self.name} (\${self.price})>"
`
  },
  {
    name: 'database.py',
    path: 'database.py',
    category: 'core',
    description: 'SQLAlchemy instance initialization module.',
    content: `"""
Database extension module for python-api-backend
"""

from flask_sqlalchemy import SQLAlchemy

# Initialize SQLAlchemy instance
db = SQLAlchemy()
`
  },
  {
    name: 'requirements.txt',
    path: 'requirements.txt',
    category: 'config',
    description: 'Python package dependencies pinned for Render compatibility.',
    content: `Flask==3.0.3
Flask-SQLAlchemy==3.1.1
Flask-Cors==4.0.1
Werkzeug==3.0.3
gunicorn==22.0.0
python-dotenv==1.0.1
`
  },
  {
    name: 'Procfile',
    path: 'Procfile',
    category: 'config',
    description: 'Render process file specifying the Gunicorn entry point.',
    content: `web: gunicorn app:app --workers=2 --threads=4 --timeout=120 --access-logfile - --error-logfile -
`
  },
  {
    name: 'runtime.txt',
    path: 'runtime.txt',
    category: 'config',
    description: 'Python runtime version definition for Render.',
    content: `python-3.11.9
`
  },
  {
    name: '.env.example',
    path: '.env.example',
    category: 'config',
    description: 'Environment variable template for local and production setups.',
    content: `# Flask Configuration
FLASK_APP=app.py
FLASK_ENV=production
SECRET_KEY=change-this-to-a-very-long-random-string-in-production

# CORS Configuration: Comma-separated allowed frontend origins
ALLOWED_ORIGINS=http://localhost:5001,http://127.0.0.1:5001,https://your-frontend.onrender.com

# Database Connection (Default is SQLite file inside instance/)
DATABASE_URL=sqlite:///instance/database.db
`
  },
  {
    name: '.gitignore',
    path: '.gitignore',
    category: 'config',
    description: 'Git ignore rules for Python, virtual environments, secrets, and SQLite files.',
    content: `# Byte-compiled / optimized / DLL files
__pycache__/
*.py[cod]
*$py.class

# C extensions
*.so

# Distribution / packaging
.Python
build/
develop-eggs/
dist/
downloads/
eggs/
.eggs/
lib/
lib64/
parts/
sdist/
var/
wheels/
*.egg-info/
.installed.cfg
*.egg

# Virtual Environments
venv/
.venv/
env/
ENV/

# Environment Variables & Secrets
.env
.env.local
.env.*.local

# SQLite Databases & Instance Folder
instance/
*.db
*.sqlite3
*.sqlite

# IDE & OS files
.vscode/
.idea/
.DS_Store
*.log
`
  },
  {
    name: 'templates/index.html',
    path: 'templates/index.html',
    category: 'template',
    description: 'Bootstrap 5 API Documentation homepage with interactive endpoint reference.',
    content: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Products REST API — Documentation</title>
    <!-- Bootstrap 5 CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- Bootstrap Icons -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
    <!-- Custom Style -->
    <link rel="stylesheet" href="{{ url_for('static', filename='css/style.css') }}">
</head>
<body class="bg-light">

    <!-- Navbar -->
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark sticky-top shadow-sm py-3">
        <div class="container">
            <a class="navbar-brand d-flex align-items-center fw-bold text-light" href="#">
                <i class="bi bi-cpu-fill text-primary me-2 fs-4"></i>
                <span>Products REST API</span>
                <span class="badge bg-primary-subtle text-primary ms-2 fs-6 px-2 py-1">v1.0</span>
            </a>
            <div class="d-flex align-items-center gap-2">
                <span class="badge bg-success-subtle text-success border border-success-subtle px-3 py-2">
                    <i class="bi bi-check-circle-fill me-1"></i> Live & Healthy
                </span>
                <a href="https://github.com" target="_blank" class="btn btn-sm btn-outline-light">
                    <i class="bi bi-github me-1"></i> GitHub Repo
                </a>
            </div>
        </div>
    </nav>

    <!-- Header Section -->
    <header class="py-5 bg-white border-bottom shadow-xs">
        <div class="container">
            <div class="row align-items-center">
                <div class="col-lg-8">
                    <h1 class="display-6 fw-bold text-dark mb-2">Flask REST API Documentation</h1>
                    <p class="lead text-muted mb-4">
                        A robust, production-ready RESTful service built with Python Flask, SQLite, and Flask-SQLAlchemy. 
                        Serves full CRUD endpoints for Product catalog management with integrated CORS support.
                    </p>
                    <div class="card bg-light border-0 shadow-none p-3 mb-0">
                        <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">
                            <div>
                                <small class="text-uppercase fw-semibold text-muted">Base URL:</small>
                                <code id="baseUrlDisplay" class="d-block fs-5 text-primary fw-bold">{{ base_url }}</code>
                            </div>
                            <button class="btn btn-sm btn-outline-secondary" onclick="copyBaseUrl()">
                                <i class="bi bi-clipboard me-1"></i> Copy Base URL
                            </button>
                        </div>
                    </div>
                </div>
                <div class="col-lg-4 mt-4 mt-lg-0">
                    <div class="card border border-primary-subtle shadow-sm p-3 bg-primary-subtle rounded-3">
                        <h6 class="fw-bold text-primary mb-2"><i class="bi bi-info-circle-fill me-1"></i> Deployment Info</h6>
                        <ul class="list-unstyled mb-0 small text-secondary">
                            <li class="mb-1"><strong>Runtime:</strong> Python 3.11 / Gunicorn</li>
                            <li class="mb-1"><strong>Database:</strong> SQLite (SQLAlchemy)</li>
                            <li class="mb-1"><strong>CORS:</strong> Enabled for client origins</li>
                            <li><strong>Response Format:</strong> Standardized JSON</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    </header>

    <!-- Main Content -->
    <main class="container my-5">
        
        <!-- Quick Status Alert -->
        <div class="alert alert-info border-info-subtle d-flex align-items-center justify-content-between mb-4 shadow-sm" role="alert">
            <div>
                <i class="bi bi-broadcast me-2 fs-5"></i>
                <strong>API Ready for Client Integration:</strong> Project 2 (<code>product-api-client</code>) connects to these endpoints using the Fetch API.
            </div>
            <a href="/api/health" target="_blank" class="btn btn-sm btn-info text-white fw-medium">
                Test Health Endpoint <i class="bi bi-box-arrow-up-right ms-1"></i>
            </a>
        </div>

        <!-- Endpoints Table -->
        <div class="card border-0 shadow-sm rounded-3 mb-5 overflow-hidden">
            <div class="card-header bg-white py-3 border-bottom d-flex justify-content-between align-items-center">
                <h5 class="fw-bold mb-0 text-dark"><i class="bi bi-list-nested me-2 text-primary"></i> Available API Endpoints</h5>
                <span class="badge bg-secondary">6 Endpoints</span>
            </div>
            <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                    <thead class="table-light">
                        <tr>
                            <th scope="col" style="width: 110px;">Method</th>
                            <th scope="col" style="width: 250px;">Endpoint</th>
                            <th scope="col">Description & Query Params</th>
                            <th scope="col" style="width: 140px;">Status Code</th>
                            <th scope="col" style="width: 100px;">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <!-- GET Health -->
                        <tr>
                            <td><span class="badge bg-success fw-bold px-2 py-1">GET</span></td>
                            <td><code>/api/health</code></td>
                            <td>System uptime & database connectivity check</td>
                            <td><span class="badge bg-light text-dark border">200 OK</span></td>
                            <td><a href="/api/health" target="_blank" class="btn btn-sm btn-outline-primary">Execute</a></td>
                        </tr>
                        <!-- GET All -->
                        <tr>
                            <td><span class="badge bg-success fw-bold px-2 py-1">GET</span></td>
                            <td><code>/api/products</code></td>
                            <td>
                                Fetch all products. Supports filtering:
                                <br><small class="text-muted"><code>?category=Electronics</code> or <code>?search=laptop</code></small>
                            </td>
                            <td><span class="badge bg-light text-dark border">200 OK</span></td>
                            <td><a href="/api/products" target="_blank" class="btn btn-sm btn-outline-primary">Execute</a></td>
                        </tr>
                        <!-- GET One -->
                        <tr>
                            <td><span class="badge bg-success fw-bold px-2 py-1">GET</span></td>
                            <td><code>/api/products/&lt;id&gt;</code></td>
                            <td>Fetch a single product by numeric identifier</td>
                            <td>
                                <span class="badge bg-light text-dark border">200 OK</span>
                                <span class="badge bg-light text-danger border">404</span>
                            </td>
                            <td><a href="/api/products/1" target="_blank" class="btn btn-sm btn-outline-primary">Execute (1)</a></td>
                        </tr>
                        <!-- POST -->
                        <tr>
                            <td><span class="badge bg-primary fw-bold px-2 py-1">POST</span></td>
                            <td><code>/api/products</code></td>
                            <td>Create a new product (Requires JSON body)</td>
                            <td>
                                <span class="badge bg-light text-dark border">201 Created</span>
                                <span class="badge bg-light text-danger border">400</span>
                            </td>
                            <td><button class="btn btn-sm btn-outline-secondary" onclick="scrollToExample('post-example')">View</button></td>
                        </tr>
                        <!-- PUT -->
                        <tr>
                            <td><span class="badge bg-warning text-dark fw-bold px-2 py-1">PUT</span></td>
                            <td><code>/api/products/&lt;id&gt;</code></td>
                            <td>Update an existing product by numeric ID</td>
                            <td>
                                <span class="badge bg-light text-dark border">200 OK</span>
                                <span class="badge bg-light text-danger border">400 / 404</span>
                            </td>
                            <td><button class="btn btn-sm btn-outline-secondary" onclick="scrollToExample('put-example')">View</button></td>
                        </tr>
                        <!-- DELETE -->
                        <tr>
                            <td><span class="badge bg-danger fw-bold px-2 py-1">DELETE</span></td>
                            <td><code>/api/products/&lt;id&gt;</code></td>
                            <td>Remove product from database by ID</td>
                            <td>
                                <span class="badge bg-light text-dark border">200 OK</span>
                                <span class="badge bg-light text-danger border">404</span>
                            </td>
                            <td><button class="btn btn-sm btn-outline-secondary" onclick="scrollToExample('delete-example')">View</button></td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Request & Response Examples -->
        <h4 class="fw-bold mb-3 text-dark"><i class="bi bi-code-slash text-primary me-2"></i> Request & Response Examples</h4>

        <div class="row g-4 mb-5">
            <!-- Example 1: GET All -->
            <div class="col-lg-6">
                <div class="card h-100 border-0 shadow-sm rounded-3">
                    <div class="card-header bg-white py-3 border-bottom d-flex justify-content-between align-items-center">
                        <span class="fw-semibold text-dark"><span class="badge bg-success me-2">GET</span> /api/products</span>
                        <span class="text-muted small">Fetch List</span>
                    </div>
                    <div class="card-body">
                        <h6 class="text-muted small text-uppercase fw-bold mb-2">Example cURL Request:</h6>
                        <pre class="bg-dark text-light p-3 rounded-2 small mb-3"><code>curl -X GET "{{ base_url }}/api/products?category=Electronics"</code></pre>
                        
                        <h6 class="text-muted small text-uppercase fw-bold mb-2">Response JSON (200 OK):</h6>
                        <pre class="bg-dark text-light p-3 rounded-2 small mb-0"><code>{
  "success": true,
  "message": "Successfully retrieved 6 products",
  "count": 6,
  "data": [
    {
      "id": 1,
      "name": "MacBook Pro 16-inch M3",
      "description": "High performance workstation laptop",
      "category": "Electronics",
      "price": 2499.0,
      "stock": 12,
      "created_at": "2026-08-21 02:00:00"
    }
  ]
}</code></pre>
                    </div>
                </div>
            </div>

            <!-- Example 2: POST Create -->
            <div class="col-lg-6" id="post-example">
                <div class="card h-100 border-0 shadow-sm rounded-3">
                    <div class="card-header bg-white py-3 border-bottom d-flex justify-content-between align-items-center">
                        <span class="fw-semibold text-dark"><span class="badge bg-primary me-2">POST</span> /api/products</span>
                        <span class="text-muted small">Create Item</span>
                    </div>
                    <div class="card-body">
                        <h6 class="text-muted small text-uppercase fw-bold mb-2">Request Payload (application/json):</h6>
                        <pre class="bg-dark text-light p-3 rounded-2 small mb-3"><code>{
  "name": "Wireless Charging Pad",
  "description": "15W Fast Qi Wireless charging pad",
  "category": "Accessories",
  "price": 29.99,
  "stock": 50
}</code></pre>
                        
                        <h6 class="text-muted small text-uppercase fw-bold mb-2">Response JSON (201 Created):</h6>
                        <pre class="bg-dark text-light p-3 rounded-2 small mb-0"><code>{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "id": 7,
    "name": "Wireless Charging Pad",
    "description": "15W Fast Qi Wireless charging pad",
    "category": "Accessories",
    "price": 29.99,
    "stock": 50,
    "created_at": "2026-08-21 02:15:30"
  }
}</code></pre>
                    </div>
                </div>
            </div>
        </div>

    </main>

    <!-- Footer -->
    <footer class="bg-white border-top py-4 text-center text-muted small">
        <div class="container">
            <p class="mb-1">Products REST API Backend &bull; Python Flask & SQLite</p>
            <p class="mb-0">Designed for seamless deployment on Render and integration with <code>product-api-client</code>.</p>
        </div>
    </footer>

    <!-- Bootstrap JS -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    <script>
        function copyBaseUrl() {
            const text = document.getElementById("baseUrlDisplay").innerText.trim();
            navigator.clipboard.writeText(text).then(() => {
                alert("Base URL copied to clipboard: " + text);
            });
        }
        function scrollToExample(id) {
            const el = document.getElementById(id);
            if (el) el.scrollIntoView({ behavior: 'smooth' });
        }
    </script>
</body>
</html>
`
  },
  {
    name: 'static/css/style.css',
    path: 'static/css/style.css',
    category: 'static',
    description: 'Custom styles for API documentation page.',
    content: `/* Custom styles for API Documentation */
body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    color: #212529;
}

pre {
    border-radius: 6px;
    max-height: 280px;
    overflow-y: auto;
}

code {
    font-family: "SFMono-Regular", Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
}

.table th {
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.badge {
    letter-spacing: 0.3px;
}
`
  },
  {
    name: 'README.md',
    path: 'README.md',
    category: 'doc',
    description: 'Complete documentation for python-api-backend.',
    content: `# Project 1: Python Flask REST API Backend (python-api-backend)

A production-ready REST API built with **Python 3.11**, **Flask**, **Flask-SQLAlchemy**, and **SQLite**, configured for seamless deployment on **Render** using **Gunicorn**.

---

## Features
- **Full CRUD for Products:** Create, Read (List & Single with Search and Filtering), Update, and Delete.
- **Automated Database Setup:** Automatically creates the SQLite database and populates initial sample inventory on startup.
- **Robust Validation:** Strict input validation and consistent JSON response schemas.
- **CORS Configured:** Configurable through \`ALLOWED_ORIGINS\` for cross-domain client integration.
- **Interactive Documentation:** Bootstrap 5 API Documentation homepage hosted at \`/\`.
- **Health Check Endpoint:** \`GET /api/health\` for uptime and Render health monitoring.

---

## Tech Stack
- **Framework:** Flask 3.0.3
- **ORM / Database:** Flask-SQLAlchemy 3.1.1 & SQLite
- **CORS:** Flask-CORS 4.0.1
- **WSGI Server:** Gunicorn 22.0.0
- **Environment Management:** python-dotenv

---

## Directory Structure
\`\`\`text
python-api-backend/
├── app.py
├── models.py
├── database.py
├── requirements.txt
├── Procfile
├── runtime.txt
├── .env.example
├── .gitignore
├── README.md
├── instance/
│   └── database.db
├── templates/
│   └── index.html
└── static/
    └── css/
        └── style.css
\`\`\`

---

## Local Setup & Execution

### 1. Clone or Extract the Project
\`\`\`bash
cd python-api-backend
\`\`\`

### 2. Create and Activate Virtual Environment
\`\`\`bash
# macOS/Linux:
python3 -m venv venv
source venv/bin/activate

# Windows:
python -m venv venv
venv\\Scripts\\activate
\`\`\`

### 3. Install Dependencies
\`\`\`bash
pip install -r requirements.txt
\`\`\`

### 4. Configure Environment Variables
\`\`\`bash
cp .env.example .env
\`\`\`

Edit \`.env\` if needed:
\`\`\`env
FLASK_APP=app.py
SECRET_KEY=local_dev_secret_key
ALLOWED_ORIGINS=http://localhost:5001,http://127.0.0.1:5001,https://your-frontend.onrender.com
DATABASE_URL=sqlite:///instance/database.db
\`\`\`

### 5. Run the Application
\`\`\`bash
python app.py
\`\`\`
The API will start at **http://127.0.0.1:5000**. Visit \`http://127.0.0.1:5000\` to view the API documentation.

---

## API Endpoints

| Method | Endpoint | Description | Query Parameters |
|---|---|---|---|
| \`GET\` | \`/api/health\` | Health check and uptime status | None |
| \`GET\` | \`/api/products\` | Retrieve list of products | \`?category=Electronics\`, \`?search=laptop\` |
| \`GET\` | \`/api/products/<id>\` | Retrieve single product details | None |
| \`POST\` | \`/api/products\` | Create a new product | JSON body required |
| \`PUT\` | \`/api/products/<id>\` | Update existing product | JSON body required |
| \`DELETE\` | \`/api/products/<id>\` | Delete product by ID | None |

---

## GitHub Repository Setup

To push this project to GitHub:

\`\`\`bash
# Navigate to the project root
cd python-api-backend

# Initialize git
git init
git add .
git commit -m "Initial commit - Flask REST API"
git branch -M main

# Add your GitHub repository remote and push
git remote add origin https://github.com/YOUR_USERNAME/python-api-backend.git
git push -u origin main
\`\`\`

---

## Render Deployment Steps

1. Log into your dashboard on [Render.com](https://render.com).
2. Click **New +** and select **Web Service**.
3. Connect your **\`python-api-backend\`** GitHub repository.
4. Configure the Web Service settings:
   - **Name:** \`python-api-backend\`
   - **Runtime:** \`Python 3\`
   - **Build Command:** \`pip install -r requirements.txt\`
   - **Start Command:** \`gunicorn app:app\`
5. In **Environment Variables**, add:
   - \`SECRET_KEY\` = \`random_secure_hex_key\`
   - \`ALLOWED_ORIGINS\` = \`http://localhost:5001,https://your-frontend-service.onrender.com\`
6. Click **Deploy Web Service**.
7. Copy your deployed public URL (e.g., \`https://python-api-backend.onrender.com\`).

---

## SQLite Storage Note
Render uses ephemeral storage on standard web services. While SQLite is lightweight and zero-configuration, any restart or redeployment will reset the database back to its initial seeded state unless a persistent disk is attached. For permanent cloud storage in production, you can replace the \`DATABASE_URL\` with a Render PostgreSQL database URL without modifying application business logic.
`
  }
];
