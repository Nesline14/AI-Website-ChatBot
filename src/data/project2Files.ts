import { ProjectFile } from '../types';

export const project2Files: ProjectFile[] = [
  {
    name: 'app.py',
    path: 'app.py',
    category: 'core',
    description: 'Main Flask Web Application with user registration, login, session auth, protected routes, and API proxy/configuration.',
    content: `"""
Flask Client Web Application for ProductHub
Author: Clean Architecture
Description: Authenticated client application using SQLite for user authentication and consuming the Project 1 REST API via Fetch.
"""

import os
import re
from datetime import datetime
from functools import wraps
from dotenv import load_dotenv
from flask import (
    Flask, render_template, request, redirect, url_for,
    flash, session, g
)
from database import db
from models import User

# Load environment variables
load_dotenv()

def create_app():
    """Application factory for the Client Web App."""
    app = Flask(__name__)

    # Configuration
    app.config["SECRET_KEY"] = os.environ.get("SECRET_KEY", "client-dev-secret-key-change-me")
    
    # Base directory for absolute paths & reliable SQLite file handling on Render/Linux
    basedir = os.path.abspath(os.path.dirname(__file__))
    instance_dir = os.path.join(basedir, "instance")
    os.makedirs(instance_dir, exist_ok=True)
    default_sqlite_path = os.path.join(instance_dir, "users.db")

    database_url = os.environ.get("DATABASE_URL")
    if not database_url:
        database_url = f"sqlite:///{default_sqlite_path}"
    elif database_url.startswith("postgres://"):
        database_url = database_url.replace("postgres://", "postgresql://", 1)
    
    app.config["SQLALCHEMY_DATABASE_URI"] = database_url
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    
    # Store API backend base URL
    app.config["API_BASE_URL"] = os.environ.get("API_BASE_URL", "http://127.0.0.1:5000").rstrip("/")

    # Initialize extensions
    db.init_app(app)

    with app.app_context():
        os.makedirs(app.instance_path, exist_ok=True)
        db.create_all()

    # ---------------------------------------------------------
    # Authentication Middleware & Decorators
    # ---------------------------------------------------------
    @app.before_request
    def load_logged_in_user():
        """Load currently logged in user into Flask global g."""
        user_id = session.get("user_id")
        if user_id is None:
            g.user = None
        else:
            g.user = db.session.get(User, user_id)

    def login_required(view):
        """Decorator to protect routes requiring user authentication."""
        @wraps(view)
        def wrapped_view(**kwargs):
            if g.user is None:
                flash("Please log in to access this page.", "warning")
                return redirect(url_for("login", next=request.url))
            return view(**kwargs)
        return wrapped_view

    # ---------------------------------------------------------
    # Public & Authentication Routes
    # ---------------------------------------------------------
    @app.route("/")
    def index():
        """Public homepage. If authenticated, redirects to dashboard."""
        if g.user:
            return redirect(url_for("dashboard"))
        return render_template("index.html")

    @app.route("/register", methods=["GET", "POST"])
    def register():
        """User registration route."""
        if g.user:
            return redirect(url_for("dashboard"))

        if request.method == "POST":
            username = request.form.get("username", "").strip()
            email = request.form.get("email", "").strip().lower()
            password = request.form.get("password", "")
            confirm_password = request.form.get("confirm_password", "")

            # Validation
            if not username or not email or not password or not confirm_password:
                flash("All fields are required.", "danger")
                return render_template("register.html", username=username, email=email)

            if len(username) < 3:
                flash("Username must be at least 3 characters long.", "danger")
                return render_template("register.html", username=username, email=email)

            email_regex = r"^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$"
            if not re.match(email_regex, email):
                flash("Please enter a valid email address.", "danger")
                return render_template("register.html", username=username, email=email)

            if len(password) < 6:
                flash("Password must be at least 6 characters long.", "danger")
                return render_template("register.html", username=username, email=email)

            if password != confirm_password:
                flash("Passwords do not match.", "danger")
                return render_template("register.html", username=username, email=email)

            # Check if user already exists
            existing_user = User.query.filter(
                (User.username.ilike(username)) | (User.email.ilike(email))
            ).first()

            if existing_user:
                if existing_user.username.lower() == username.lower():
                    flash("Username is already taken. Please choose another.", "danger")
                else:
                    flash("Email address is already registered.", "danger")
                return render_template("register.html", username=username, email=email)

            # Create new user
            new_user = User(username=username, email=email)
            new_user.set_password(password)
            db.session.add(new_user)
            db.session.commit()

            flash("Registration successful! Please log in with your credentials.", "success")
            return redirect(url_for("login"))

        return render_template("register.html")

    @app.route("/login", methods=["GET", "POST"])
    def login():
        """User login route."""
        if g.user:
            return redirect(url_for("dashboard"))

        if request.method == "POST":
            login_identity = request.form.get("login_identity", "").strip()
            password = request.form.get("password", "")

            if not login_identity or not password:
                flash("Please provide both username/email and password.", "danger")
                return render_template("login.html", login_identity=login_identity)

            # Find user by username or email
            user = User.query.filter(
                (User.username.ilike(login_identity)) | (User.email.ilike(login_identity))
            ).first()

            if user is None or not user.check_password(password):
                flash("Invalid username/email or password.", "danger")
                return render_template("login.html", login_identity=login_identity)

            # Login successful: store in session
            session.clear()
            session["user_id"] = user.id
            session["username"] = user.username

            flash(f"Welcome back, {user.username}!", "success")
            next_page = request.args.get("next")
            if next_page and next_page.startswith("/"):
                return redirect(next_page)
            return redirect(url_for("dashboard"))

        return render_template("login.html")

    @app.route("/logout")
    def logout():
        """Log out user and clear session."""
        session.clear()
        flash("You have been logged out successfully.", "info")
        return redirect(url_for("login"))

    # ---------------------------------------------------------
    # Protected Application Routes
    # ---------------------------------------------------------
    @app.route("/dashboard")
    @login_required
    def dashboard():
        """User dashboard showing summary statistics from Project 1 API."""
        return render_template(
            "dashboard.html",
            user=g.user,
            api_base_url=app.config["API_BASE_URL"]
        )

    @app.route("/products")
    @login_required
    def products():
        """Interactive products management page with Fetch API integration."""
        return render_template(
            "products.html",
            user=g.user,
            api_base_url=app.config["API_BASE_URL"]
        )

    @app.route("/profile")
    @login_required
    def profile():
        """User profile and configuration page."""
        return render_template(
            "profile.html",
            user=g.user,
            api_base_url=app.config["API_BASE_URL"]
        )

    return app

# Expose app for WSGI / Gunicorn (gunicorn app:app)
app = create_app()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5001))
    app.run(host="0.0.0.0", port=port, debug=True)
`
  },
  {
    name: 'models.py',
    path: 'models.py',
    category: 'core',
    description: 'SQLAlchemy User model with Werkzeug password hashing.',
    content: `"""
SQLAlchemy Models for product-api-client
"""

from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from database import db

class User(db.Model):
    """User account model for client application authentication."""
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    username = db.Column(db.String(80), unique=True, nullable=False, index=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)

    def set_password(self, password):
        """Generate and store secure salted password hash."""
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        """Verify provided password against stored hash."""
        return check_password_hash(self.password_hash, password)

    def __repr__(self):
        return f"<User {self.id}: {self.username}>"
`
  },
  {
    name: 'database.py',
    path: 'database.py',
    category: 'core',
    description: 'SQLAlchemy instance initialization module.',
    content: `"""
Database extension module for product-api-client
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
    description: 'Python package requirements for Project 2.',
    content: `Flask==3.0.3
Flask-SQLAlchemy==3.1.1
Werkzeug==3.0.3
requests==2.32.3
gunicorn==22.0.0
python-dotenv==1.0.1
`
  },
  {
    name: 'Procfile',
    path: 'Procfile',
    category: 'config',
    description: 'Render process file for the client web app.',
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
    description: 'Environment variables template for Project 2.',
    content: `# Flask Web Application Secret Key
SECRET_KEY=generate_a_very_long_secure_random_key_here

# Backend REST API Base URL (Project 1 live URL on Render or local URL)
# Local development:
# API_BASE_URL=http://127.0.0.1:5000
# Production Render deployment:
API_BASE_URL=https://python-api-backend.onrender.com

# User Database URI
DATABASE_URL=sqlite:///instance/users.db
`
  },
  {
    name: '.gitignore',
    path: '.gitignore',
    category: 'config',
    description: 'Git ignore file protecting secrets and user databases.',
    content: `# Byte-compiled / optimized / DLL files
__pycache__/
*.py[cod]
*$py.class

# Virtual Environments
venv/
.venv/
env/

# Environment Variables & Secrets
.env
.env.local

# SQLite Database Files
instance/
*.db
*.sqlite3
*.sqlite

# OS & Editor
.DS_Store
.vscode/
.idea/
`
  },
  {
    name: 'templates/base.html',
    path: 'templates/base.html',
    category: 'template',
    description: 'Master layout template with Bootstrap 5 navbar, alerts, and footer.',
    content: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{% block title %}ProductHub{% endblock %} — API Client Web App</title>
    <!-- Bootstrap 5 CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- Bootstrap Icons -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
    <!-- Custom CSS -->
    <link rel="stylesheet" href="{{ url_for('static', filename='css/style.css') }}">
    <!-- Inject API Base URL safely from Flask environment -->
    {% if api_base_url %}
    <meta name="api-base-url" content="{{ api_base_url }}">
    <script>
        window.API_BASE_URL = "{{ api_base_url }}";
    </script>
    {% endif %}
</head>
<body class="bg-light d-flex flex-column min-vh-100">

    <!-- Navbar -->
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark sticky-top shadow-sm py-2">
        <div class="container">
            <a class="navbar-brand d-flex align-items-center fw-bold text-light" href="{{ url_for('index') }}">
                <i class="bi bi-box-seam-fill text-primary me-2 fs-4"></i>
                <span>ProductHub</span>
            </a>
            
            <button class="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navbarMain" aria-controls="navbarMain" aria-expanded="false" aria-label="Toggle navigation">
                <span class="navbar-toggler-icon"></span>
            </button>

            <div class="collapse navbar-collapse" id="navbarMain">
                {% if g.user %}
                <ul class="navbar-nav me-auto mb-2 mb-lg-0">
                    <li class="nav-item">
                        <a class="nav-link {% if request.endpoint == 'dashboard' %}active text-white fw-semibold{% endif %}" href="{{ url_for('dashboard') }}">
                            <i class="bi bi-speedometer2 me-1"></i> Dashboard
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link {% if request.endpoint == 'products' %}active text-white fw-semibold{% endif %}" href="{{ url_for('products') }}">
                            <i class="bi bi-boxes me-1"></i> Products
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link {% if request.endpoint == 'profile' %}active text-white fw-semibold{% endif %}" href="{{ url_for('profile') }}">
                            <i class="bi bi-person-circle me-1"></i> Profile
                        </a>
                    </li>
                </ul>
                <div class="d-flex align-items-center gap-3">
                    <span class="badge bg-secondary-subtle text-light border border-secondary px-3 py-2">
                        <i class="bi bi-person-fill me-1"></i> {{ g.user.username }}
                    </span>
                    <a href="{{ url_for('logout') }}" class="btn btn-sm btn-outline-danger">
                        <i class="bi bi-box-arrow-right me-1"></i> Logout
                    </a>
                </div>
                {% else %}
                <ul class="navbar-nav ms-auto mb-2 mb-lg-0 gap-2">
                    <li class="nav-item">
                        <a class="nav-link text-light" href="{{ url_for('login') }}">
                            <i class="bi bi-box-arrow-in-right me-1"></i> Login
                        </a>
                    </li>
                    <li class="nav-item">
                        <a class="btn btn-sm btn-primary px-3" href="{{ url_for('register') }}">
                            <i class="bi bi-person-plus me-1"></i> Register
                        </a>
                    </li>
                </ul>
                {% endif %}
            </div>
        </div>
    </nav>

    <!-- Flash Messages -->
    <div class="container mt-3">
        {% with messages = get_flashed_messages(with_categories=true) %}
            {% if messages %}
                {% for category, message in messages %}
                <div class="alert alert-{{ category }} alert-dismissible fade show shadow-sm" role="alert">
                    <i class="bi {% if category == 'success' %}bi-check-circle-fill{% elif category == 'danger' %}bi-exclamation-triangle-fill{% else %}bi-info-circle-fill{% endif %} me-2"></i>
                    {{ message }}
                    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                </div>
                {% endfor %}
            {% endif %}
        {% endwith %}
    </div>

    <!-- Main Body Container -->
    <main class="flex-grow-1">
        {% block content %}{% endblock %}
    </main>

    <!-- Footer -->
    <footer class="bg-white border-top py-4 text-center text-muted small mt-5">
        <div class="container">
            <p class="mb-1"><strong>ProductHub</strong> &bull; Authenticated Flask API Client Web Application</p>
            <p class="mb-0">Consuming live REST APIs via JavaScript Fetch. Connected Backend: <code class="text-primary">{{ api_base_url or 'Configured via .env' }}</code></p>
        </div>
    </footer>

    <!-- Bootstrap Bundle JS -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    {% block scripts %}{% endblock %}
</body>
</html>
`
  },
  {
    name: 'templates/index.html',
    path: 'templates/index.html',
    category: 'template',
    description: 'Public landing page introducing the ProductHub application.',
    content: `{% extends "base.html" %}

{% block title %}Welcome{% endblock %}

{% block content %}
<div class="container py-5 my-auto">
    <div class="row align-items-center g-5 py-4">
        <div class="col-lg-7">
            <span class="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-2 mb-3">
                <i class="bi bi-stars me-1"></i> Two-Tier Connected Architecture
            </span>
            <h1 class="display-5 fw-bold text-dark lh-sm mb-3">
                Manage your Products seamlessly with <span class="text-primary">ProductHub</span>
            </h1>
            <p class="lead text-muted mb-4">
                An authenticated client web application built with Flask & Bootstrap 5. 
                Securely authenticates users with SQLite and connects directly to the 
                <strong>python-api-backend</strong> REST API for full real-time CRUD operations.
            </p>
            <div class="d-flex flex-wrap gap-3">
                <a href="{{ url_for('register') }}" class="btn btn-primary btn-lg px-4 shadow-sm">
                    <i class="bi bi-person-plus-fill me-2"></i> Get Started Free
                </a>
                <a href="{{ url_for('login') }}" class="btn btn-outline-secondary btn-lg px-4">
                    <i class="bi bi-box-arrow-in-right me-2"></i> User Login
                </a>
            </div>
        </div>
        <div class="col-lg-5">
            <div class="card border-0 shadow-lg rounded-4 overflow-hidden bg-white p-4">
                <h5 class="fw-bold text-dark mb-3"><i class="bi bi-hdd-network text-primary me-2"></i> System Architecture</h5>
                <div class="d-flex flex-column gap-3">
                    <div class="p-3 bg-light rounded-3 border">
                        <div class="d-flex align-items-center justify-content-between mb-1">
                            <strong class="text-dark">1. Project 1: REST API</strong>
                            <span class="badge bg-success">Port 5000</span>
                        </div>
                        <small class="text-muted">Serves JSON endpoints with SQLite, CORS, and Gunicorn.</small>
                    </div>
                    <div class="text-center text-primary fs-5">
                        <i class="bi bi-arrow-down-up"></i>
                    </div>
                    <div class="p-3 bg-light rounded-3 border border-primary-subtle">
                        <div class="d-flex align-items-center justify-content-between mb-1">
                            <strong class="text-dark">2. Project 2: Web Client</strong>
                            <span class="badge bg-primary">Port 5001</span>
                        </div>
                        <small class="text-muted">Handles user auth session & makes dynamic Fetch API calls.</small>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>
{% endblock %}
`
  },
  {
    name: 'templates/login.html',
    path: 'templates/login.html',
    category: 'template',
    description: 'User login page with clean Bootstrap 5 card layout.',
    content: `{% extends "base.html" %}

{% block title %}User Login{% endblock %}

{% block content %}
<div class="container py-5">
    <div class="row justify-content-center">
        <div class="col-md-6 col-lg-5">
            <div class="card border-0 shadow-sm rounded-4 p-4 p-sm-5 bg-white">
                <div class="text-center mb-4">
                    <div class="d-inline-flex p-3 bg-primary-subtle text-primary rounded-circle mb-3">
                        <i class="bi bi-shield-lock-fill fs-3"></i>
                    </div>
                    <h3 class="fw-bold text-dark">Welcome Back</h3>
                    <p class="text-muted small">Sign in to access your ProductHub dashboard</p>
                </div>

                <form method="POST" action="{{ url_for('login') }}">
                    <div class="mb-3">
                        <label for="login_identity" class="form-label fw-semibold text-secondary small">Username or Email</label>
                        <div class="input-group">
                            <span class="input-group-text bg-light border-end-0"><i class="bi bi-person text-muted"></i></span>
                            <input type="text" class="form-control bg-light border-start-0" id="login_identity" name="login_identity" value="{{ login_identity or '' }}" required autofocus placeholder="e.g., admin or user@example.com">
                        </div>
                    </div>

                    <div class="mb-4">
                        <label for="password" class="form-label fw-semibold text-secondary small">Password</label>
                        <div class="input-group">
                            <span class="input-group-text bg-light border-end-0"><i class="bi bi-key text-muted"></i></span>
                            <input type="password" class="form-control bg-light border-start-0" id="password" name="password" required placeholder="••••••••">
                        </div>
                    </div>

                    <button type="submit" class="btn btn-primary w-100 py-2 fw-semibold shadow-sm mb-3">
                        <i class="bi bi-box-arrow-in-right me-1"></i> Sign In
                    </button>
                </form>

                <div class="text-center mt-3 pt-3 border-top">
                    <span class="text-muted small">Don't have an account?</span>
                    <a href="{{ url_for('register') }}" class="fw-semibold text-primary text-decoration-none ms-1 small">Create Account</a>
                </div>
            </div>
        </div>
    </div>
</div>
{% endblock %}
`
  },
  {
    name: 'templates/register.html',
    path: 'templates/register.html',
    category: 'template',
    description: 'User registration form with password confirmation and client-side validation.',
    content: `{% extends "base.html" %}

{% block title %}Register Account{% endblock %}

{% block content %}
<div class="container py-5">
    <div class="row justify-content-center">
        <div class="col-md-7 col-lg-5">
            <div class="card border-0 shadow-sm rounded-4 p-4 p-sm-5 bg-white">
                <div class="text-center mb-4">
                    <div class="d-inline-flex p-3 bg-success-subtle text-success rounded-circle mb-3">
                        <i class="bi bi-person-plus-fill fs-3"></i>
                    </div>
                    <h3 class="fw-bold text-dark">Create Account</h3>
                    <p class="text-muted small">Register to start managing products with REST API integration</p>
                </div>

                <form method="POST" action="{{ url_for('register') }}">
                    <div class="mb-3">
                        <label for="username" class="form-label fw-semibold text-secondary small">Username</label>
                        <div class="input-group">
                            <span class="input-group-text bg-light border-end-0"><i class="bi bi-person text-muted"></i></span>
                            <input type="text" class="form-control bg-light border-start-0" id="username" name="username" value="{{ username or '' }}" required minlength="3" placeholder="Choose a username">
                        </div>
                    </div>

                    <div class="mb-3">
                        <label for="email" class="form-label fw-semibold text-secondary small">Email Address</label>
                        <div class="input-group">
                            <span class="input-group-text bg-light border-end-0"><i class="bi bi-envelope text-muted"></i></span>
                            <input type="email" class="form-control bg-light border-start-0" id="email" name="email" value="{{ email or '' }}" required placeholder="name@domain.com">
                        </div>
                    </div>

                    <div class="mb-3">
                        <label for="password" class="form-label fw-semibold text-secondary small">Password</label>
                        <div class="input-group">
                            <span class="input-group-text bg-light border-end-0"><i class="bi bi-key text-muted"></i></span>
                            <input type="password" class="form-control bg-light border-start-0" id="password" name="password" required minlength="6" placeholder="Minimum 6 characters">
                        </div>
                    </div>

                    <div class="mb-4">
                        <label for="confirm_password" class="form-label fw-semibold text-secondary small">Confirm Password</label>
                        <div class="input-group">
                            <span class="input-group-text bg-light border-end-0"><i class="bi bi-check2-circle text-muted"></i></span>
                            <input type="password" class="form-control bg-light border-start-0" id="confirm_password" name="confirm_password" required minlength="6" placeholder="Re-enter password">
                        </div>
                    </div>

                    <button type="submit" class="btn btn-success w-100 py-2 fw-semibold shadow-sm mb-3">
                        <i class="bi bi-person-check-fill me-1"></i> Register Account
                    </button>
                </form>

                <div class="text-center mt-3 pt-3 border-top">
                    <span class="text-muted small">Already have an account?</span>
                    <a href="{{ url_for('login') }}" class="fw-semibold text-primary text-decoration-none ms-1 small">Sign In</a>
                </div>
            </div>
        </div>
    </div>
</div>
{% endblock %}
`
  },
  {
    name: 'templates/dashboard.html',
    path: 'templates/dashboard.html',
    category: 'template',
    description: 'Dashboard page with summary cards, live API connection status, and recent items.',
    content: `{% extends "base.html" %}

{% block title %}Dashboard{% endblock %}

{% block content %}
<div class="container py-4">
    <!-- Welcome Header -->
    <div class="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4 pb-2 border-bottom">
        <div>
            <h2 class="fw-bold text-dark mb-1">Welcome back, {{ user.username }}! 👋</h2>
            <p class="text-muted mb-0 small">Real-time overview of products synced from <strong>Project 1 REST API</strong>.</p>
        </div>
        <div class="d-flex align-items-center gap-2">
            <span id="apiStatusBadge" class="badge bg-secondary px-3 py-2">
                <span class="spinner-border spinner-border-sm me-1" role="status"></span> Checking API...
            </span>
            <a href="{{ url_for('products') }}" class="btn btn-primary btn-sm">
                <i class="bi bi-boxes me-1"></i> Manage Products
            </a>
        </div>
    </div>

    <!-- Statistics Cards Grid -->
    <div class="row g-3 mb-4">
        <!-- Total Products -->
        <div class="col-sm-6 col-lg-3">
            <div class="card border-0 shadow-sm rounded-3 p-3 bg-white h-100">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <span class="text-muted small text-uppercase fw-semibold">Total Products</span>
                        <h3 id="statTotalProducts" class="fw-bold text-dark mb-0 mt-1">--</h3>
                    </div>
                    <div class="p-3 bg-primary-subtle text-primary rounded-3">
                        <i class="bi bi-box-seam fs-4"></i>
                    </div>
                </div>
            </div>
        </div>

        <!-- Total Categories -->
        <div class="col-sm-6 col-lg-3">
            <div class="card border-0 shadow-sm rounded-3 p-3 bg-white h-100">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <span class="text-muted small text-uppercase fw-semibold">Categories</span>
                        <h3 id="statCategories" class="fw-bold text-dark mb-0 mt-1">--</h3>
                    </div>
                    <div class="p-3 bg-info-subtle text-info rounded-3">
                        <i class="bi bi-tags fs-4"></i>
                    </div>
                </div>
            </div>
        </div>

        <!-- Low Stock Alert -->
        <div class="col-sm-6 col-lg-3">
            <div class="card border-0 shadow-sm rounded-3 p-3 bg-white h-100">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <span class="text-muted small text-uppercase fw-semibold">Low Stock (&lt; 10)</span>
                        <h3 id="statLowStock" class="fw-bold text-warning mb-0 mt-1">--</h3>
                    </div>
                    <div class="p-3 bg-warning-subtle text-warning rounded-3">
                        <i class="bi bi-exclamation-triangle fs-4"></i>
                    </div>
                </div>
            </div>
        </div>

        <!-- API Latency / Health -->
        <div class="col-sm-6 col-lg-3">
            <div class="card border-0 shadow-sm rounded-3 p-3 bg-white h-100">
                <div class="d-flex justify-content-between align-items-center">
                    <div>
                        <span class="text-muted small text-uppercase fw-semibold">API Health</span>
                        <h3 id="statApiHealth" class="fw-bold text-success mb-0 mt-1">--</h3>
                    </div>
                    <div class="p-3 bg-success-subtle text-success rounded-3">
                        <i class="bi bi-activity fs-4"></i>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Recent Products Table Card -->
    <div class="card border-0 shadow-sm rounded-3 overflow-hidden bg-white mb-4">
        <div class="card-header bg-white py-3 border-bottom d-flex justify-content-between align-items-center">
            <h5 class="fw-bold mb-0 text-dark"><i class="bi bi-clock-history me-2 text-primary"></i> Recently Added Products</h5>
            <button class="btn btn-sm btn-outline-secondary" onclick="loadDashboardStats()">
                <i class="bi bi-arrow-clockwise me-1"></i> Refresh
            </button>
        </div>
        <div class="card-body p-0">
            <div id="dashboardLoading" class="text-center py-5">
                <div class="spinner-border text-primary" role="status"></div>
                <p class="text-muted mt-2 small">Fetching latest data from {{ api_base_url }}...</p>
            </div>
            <div id="dashboardError" class="alert alert-danger m-3 d-none" role="alert">
                <i class="bi bi-exclamation-octagon-fill me-2"></i>
                <span id="dashboardErrorMessage">Unable to reach the REST API server.</span>
                <button class="btn btn-sm btn-outline-danger ms-3" onclick="loadDashboardStats()">Retry</button>
            </div>
            <div class="table-responsive">
                <table class="table table-hover align-middle mb-0 d-none" id="recentProductsTable">
                    <thead class="table-light">
                        <tr>
                            <th>ID</th>
                            <th>Product Name</th>
                            <th>Category</th>
                            <th>Price</th>
                            <th>Stock</th>
                        </tr>
                    </thead>
                    <tbody id="recentProductsBody">
                        <!-- Populated by JavaScript -->
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>
{% endblock %}

{% block scripts %}
<script>
async function loadDashboardStats() {
    const statusBadge = document.getElementById("apiStatusBadge");
    const loadingEl = document.getElementById("dashboardLoading");
    const errorEl = document.getElementById("dashboardError");
    const tableEl = document.getElementById("recentProductsTable");
    const tbody = document.getElementById("recentProductsBody");

    loadingEl.classList.remove("d-none");
    errorEl.classList.add("d-none");
    tableEl.classList.add("d-none");

    const startTime = performance.now();

    try {
        // 1. Health check
        const healthRes = await fetch(\`\${window.API_BASE_URL}/api/health\`);
        const duration = Math.round(performance.now() - startTime);

        if (healthRes.ok) {
            statusBadge.className = "badge bg-success-subtle text-success border border-success-subtle px-3 py-2";
            statusBadge.innerHTML = \`<i class="bi bi-check-circle-fill me-1"></i> Online (\${duration}ms)\`;
            document.getElementById("statApiHealth").innerText = "Online";
        } else {
            throw new Error(\`Health check returned \${healthRes.status}\`);
        }

        // 2. Fetch products
        const productsRes = await fetch(\`\${window.API_BASE_URL}/api/products\`);
        const json = await productsRes.json();

        if (!json.success || !Array.isArray(json.data)) {
            throw new Error(json.message || "Failed to load product data");
        }

        const products = json.data;

        // Compute metrics
        document.getElementById("statTotalProducts").innerText = products.length;
        
        const categories = new Set(products.map(p => p.category));
        document.getElementById("statCategories").innerText = categories.size;

        const lowStockCount = products.filter(p => p.stock < 10).length;
        document.getElementById("statLowStock").innerText = lowStockCount;

        // Render recent products
        tbody.innerHTML = "";
        const recent = products.slice(-5).reverse();

        if (recent.length === 0) {
            tbody.innerHTML = \`<tr><td colspan="5" class="text-center py-4 text-muted">No products found in backend catalog.</td></tr>\`;
        } else {
            recent.forEach(p => {
                const tr = document.createElement("tr");
                tr.innerHTML = \`
                    <td><span class="text-muted fw-bold">#\${p.id}</span></td>
                    <td><strong>\${escapeHtml(p.name)}</strong></td>
                    <td><span class="badge bg-light text-dark border">\${escapeHtml(p.category)}</span></td>
                    <td class="text-success fw-bold">$\${parseFloat(p.price).toFixed(2)}</td>
                    <td>
                        <span class="badge \${p.stock < 5 ? 'bg-danger' : (p.stock < 10 ? 'bg-warning text-dark' : 'bg-success')}">
                            \${p.stock} units
                        </span>
                    </td>
                \`;
                tbody.appendChild(tr);
            });
        }

        loadingEl.classList.add("d-none");
        tableEl.classList.remove("d-none");

    } catch (err) {
        console.error("Dashboard Fetch Error:", err);
        statusBadge.className = "badge bg-danger-subtle text-danger border border-danger-subtle px-3 py-2";
        statusBadge.innerHTML = \`<i class="bi bi-x-circle-fill me-1"></i> Offline\`;
        document.getElementById("statApiHealth").innerText = "Offline";
        
        loadingEl.classList.add("d-none");
        errorEl.classList.remove("d-none");
        document.getElementById("dashboardErrorMessage").innerText = \`Error connecting to API backend (\${window.API_BASE_URL}): \${err.message}. If deploying on Render, the backend service may be waking up from sleep.\`;
    }
}

function escapeHtml(text) {
    if (!text) return "";
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

document.addEventListener("DOMContentLoaded", loadDashboardStats);
</script>
{% endblock %}
`
  },
  {
    name: 'templates/products.html',
    path: 'templates/products.html',
    category: 'template',
    description: 'Full CRUD product management page with search, filters, and Bootstrap modals.',
    content: `{% extends "base.html" %}

{% block title %}Products Management{% endblock %}

{% block content %}
<div class="container py-4">
    <!-- Header -->
    <div class="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4 pb-2 border-bottom">
        <div>
            <h2 class="fw-bold text-dark mb-1">Product Catalog</h2>
            <p class="text-muted mb-0 small">Live CRUD interface communicating with <code>{{ api_base_url }}/api/products</code>.</p>
        </div>
        <button class="btn btn-primary shadow-sm" data-bs-toggle="modal" data-bs-target="#createProductModal">
            <i class="bi bi-plus-circle-fill me-1"></i> Add New Product
        </button>
    </div>

    <!-- Filter & Search Bar -->
    <div class="card border-0 shadow-sm rounded-3 p-3 bg-white mb-4">
        <div class="row g-3 align-items-center">
            <div class="col-md-6 col-lg-5">
                <div class="input-group">
                    <span class="input-group-text bg-light border-end-0"><i class="bi bi-search text-muted"></i></span>
                    <input type="text" id="searchInput" class="form-control bg-light border-start-0" placeholder="Search by name or description...">
                </div>
            </div>
            <div class="col-md-4 col-lg-4">
                <select id="categoryFilter" class="form-select bg-light">
                    <option value="">All Categories</option>
                    <!-- Dynamically populated -->
                </select>
            </div>
            <div class="col-md-2 col-lg-3 text-md-end">
                <button id="refreshBtn" class="btn btn-outline-secondary w-100 w-md-auto" onclick="fetchProducts()">
                    <i class="bi bi-arrow-clockwise me-1"></i> Refresh
                </button>
            </div>
        </div>
    </div>

    <!-- Alert Messages Container -->
    <div id="productAlertContainer"></div>

    <!-- Main Products Table Card -->
    <div class="card border-0 shadow-sm rounded-3 overflow-hidden bg-white">
        <div class="card-body p-0">
            <!-- Loading State -->
            <div id="productsLoading" class="text-center py-5">
                <div class="spinner-border text-primary" role="status"></div>
                <p class="text-muted mt-2 small">Loading products from REST API...</p>
            </div>

            <!-- Error State -->
            <div id="productsError" class="alert alert-danger m-4 d-none" role="alert">
                <div class="d-flex align-items-center justify-content-between">
                    <div>
                        <i class="bi bi-exclamation-triangle-fill me-2 fs-5"></i>
                        <span id="productsErrorMessage">Failed to connect to API backend.</span>
                    </div>
                    <button class="btn btn-sm btn-outline-danger" onclick="fetchProducts()">Try Again</button>
                </div>
            </div>

            <!-- Empty State -->
            <div id="productsEmpty" class="text-center py-5 d-none">
                <div class="p-3 bg-light d-inline-block rounded-circle mb-3">
                    <i class="bi bi-inbox text-muted fs-2"></i>
                </div>
                <h5 class="fw-bold text-dark">No Products Found</h5>
                <p class="text-muted small">No products matched your search or the catalog is empty.</p>
                <button class="btn btn-sm btn-primary" data-bs-toggle="modal" data-bs-target="#createProductModal">
                    <i class="bi bi-plus-lg me-1"></i> Create First Product
                </button>
            </div>

            <!-- Products Table -->
            <div class="table-responsive">
                <table class="table table-hover align-middle mb-0 d-none" id="productsTable">
                    <thead class="table-light">
                        <tr>
                            <th scope="col" style="width: 70px;">ID</th>
                            <th scope="col">Product Name</th>
                            <th scope="col">Category</th>
                            <th scope="col">Price</th>
                            <th scope="col">Stock</th>
                            <th scope="col" style="width: 170px;" class="text-end">Actions</th>
                        </tr>
                    </thead>
                    <tbody id="productsTableBody">
                        <!-- Populated by products.js -->
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<!-- ========================================================= -->
<!-- MODAL: CREATE PRODUCT -->
<!-- ========================================================= -->
<div class="modal fade" id="createProductModal" tabindex="-1" aria-labelledby="createProductModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow">
            <div class="modal-header bg-light">
                <h5 class="modal-title fw-bold text-dark" id="createProductModalLabel"><i class="bi bi-plus-circle text-primary me-2"></i> Add New Product</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <form id="createProductForm" onsubmit="handleCreateProduct(event)">
                <div class="modal-body p-4">
                    <div id="createModalAlert" class="alert alert-danger d-none" role="alert"></div>
                    
                    <div class="mb-3">
                        <label for="createName" class="form-label fw-semibold small">Product Name *</label>
                        <input type="text" class="form-control" id="createName" required placeholder="e.g., Mechanical Keyboard">
                    </div>

                    <div class="mb-3">
                        <label for="createCategory" class="form-label fw-semibold small">Category *</label>
                        <input type="text" class="form-control" id="createCategory" required placeholder="e.g., Electronics, Audio, Accessories">
                    </div>

                    <div class="row g-3 mb-3">
                        <div class="col-6">
                            <label for="createPrice" class="form-label fw-semibold small">Price ($) *</label>
                            <input type="number" step="0.01" min="0" class="form-control" id="createPrice" required placeholder="99.99">
                        </div>
                        <div class="col-6">
                            <label for="createStock" class="form-label fw-semibold small">Initial Stock *</label>
                            <input type="number" min="0" class="form-control" id="createStock" required placeholder="25">
                        </div>
                    </div>

                    <div class="mb-2">
                        <label for="createDescription" class="form-label fw-semibold small">Description</label>
                        <textarea class="form-control" id="createDescription" rows="3" placeholder="Detailed product specifications..."></textarea>
                    </div>
                </div>
                <div class="modal-footer bg-light">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" id="createSubmitBtn" class="btn btn-primary fw-semibold">
                        <i class="bi bi-check-lg me-1"></i> Save Product
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>

<!-- ========================================================= -->
<!-- MODAL: EDIT PRODUCT -->
<!-- ========================================================= -->
<div class="modal fade" id="editProductModal" tabindex="-1" aria-labelledby="editProductModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow">
            <div class="modal-header bg-light">
                <h5 class="modal-title fw-bold text-dark" id="editProductModalLabel"><i class="bi bi-pencil-square text-warning me-2"></i> Edit Product</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <form id="editProductForm" onsubmit="handleUpdateProduct(event)">
                <input type="hidden" id="editProductId">
                <div class="modal-body p-4">
                    <div id="editModalAlert" class="alert alert-danger d-none" role="alert"></div>

                    <div class="mb-3">
                        <label for="editName" class="form-label fw-semibold small">Product Name *</label>
                        <input type="text" class="form-control" id="editName" required>
                    </div>

                    <div class="mb-3">
                        <label for="editCategory" class="form-label fw-semibold small">Category *</label>
                        <input type="text" class="form-control" id="editCategory" required>
                    </div>

                    <div class="row g-3 mb-3">
                        <div class="col-6">
                            <label for="editPrice" class="form-label fw-semibold small">Price ($) *</label>
                            <input type="number" step="0.01" min="0" class="form-control" id="editPrice" required>
                        </div>
                        <div class="col-6">
                            <label for="editStock" class="form-label fw-semibold small">Stock *</label>
                            <input type="number" min="0" class="form-control" id="editStock" required>
                        </div>
                    </div>

                    <div class="mb-2">
                        <label for="editDescription" class="form-label fw-semibold small">Description</label>
                        <textarea class="form-control" id="editDescription" rows="3"></textarea>
                    </div>
                </div>
                <div class="modal-footer bg-light">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" id="editSubmitBtn" class="btn btn-warning text-dark fw-semibold">
                        <i class="bi bi-save me-1"></i> Update Changes
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>

<!-- ========================================================= -->
<!-- MODAL: VIEW PRODUCT DETAILS -->
<!-- ========================================================= -->
<div class="modal fade" id="viewProductModal" tabindex="-1" aria-labelledby="viewProductModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow">
            <div class="modal-header bg-light">
                <h5 class="modal-title fw-bold text-dark" id="viewProductModalLabel"><i class="bi bi-info-circle text-info me-2"></i> Product Details</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body p-4">
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <span id="viewProductCategory" class="badge bg-primary-subtle text-primary border border-primary-subtle px-3 py-2">Category</span>
                    <span id="viewProductId" class="text-muted small fw-bold">ID: #0</span>
                </div>
                <h4 id="viewProductName" class="fw-bold text-dark mb-2">Product Name</h4>
                <p id="viewProductDescription" class="text-muted mb-4">Description text...</p>
                
                <div class="row g-3 p-3 bg-light rounded-3 border">
                    <div class="col-6">
                        <small class="text-muted d-block text-uppercase fw-semibold">Price</small>
                        <span id="viewProductPrice" class="fs-4 fw-bold text-success">$0.00</span>
                    </div>
                    <div class="col-6">
                        <small class="text-muted d-block text-uppercase fw-semibold">Available Stock</small>
                        <span id="viewProductStock" class="fs-4 fw-bold text-dark">0 units</span>
                    </div>
                    <div class="col-12 border-top pt-2 mt-2">
                        <small class="text-muted">Created at: <span id="viewProductCreated" class="fw-semibold text-secondary">--</span></small>
                    </div>
                </div>
            </div>
            <div class="modal-footer bg-light">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
            </div>
        </div>
    </div>
</div>

<!-- ========================================================= -->
<!-- MODAL: DELETE CONFIRMATION -->
<!-- ========================================================= -->
<div class="modal fade" id="deleteProductModal" tabindex="-1" aria-labelledby="deleteProductModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content border-0 shadow">
            <div class="modal-header bg-danger text-white">
                <h5 class="modal-title fw-bold" id="deleteProductModalLabel"><i class="bi bi-trash3-fill me-2"></i> Confirm Deletion</h5>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body p-4 text-center">
                <div class="p-3 bg-danger-subtle text-danger d-inline-block rounded-circle mb-3">
                    <i class="bi bi-exclamation-triangle-fill fs-2"></i>
                </div>
                <h5 class="fw-bold text-dark mb-2">Are you sure you want to delete this product?</h5>
                <p class="text-muted mb-3">Product Name: <strong id="deleteProductName" class="text-dark">--</strong></p>
                <p class="text-danger small mb-0">This action will immediately delete the record from the Project 1 REST API database.</p>
                <input type="hidden" id="deleteProductId">
            </div>
            <div class="modal-footer bg-light justify-content-center">
                <button type="button" class="btn btn-secondary px-4" data-bs-dismiss="modal">Cancel</button>
                <button type="button" id="confirmDeleteBtn" class="btn btn-danger px-4 fw-semibold" onclick="executeDeleteProduct()">
                    <i class="bi bi-trash3 me-1"></i> Yes, Delete Product
                </button>
            </div>
        </div>
    </div>
</div>
{% endblock %}

{% block scripts %}
<!-- Modular Products JavaScript -->
<script src="{{ url_for('static', filename='js/products.js') }}"></script>
{% endblock %}
`
  },
  {
    name: 'templates/profile.html',
    path: 'templates/profile.html',
    category: 'template',
    description: 'User profile page showing account information and connected REST API endpoint settings.',
    content: `{% extends "base.html" %}

{% block title %}User Profile{% endblock %}

{% block content %}
<div class="container py-4">
    <div class="row justify-content-center">
        <div class="col-lg-8">
            <div class="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white mb-4">
                <div class="d-flex align-items-center gap-3 mb-4 pb-3 border-bottom">
                    <div class="p-3 bg-primary-subtle text-primary rounded-circle">
                        <i class="bi bi-person-badge fs-2"></i>
                    </div>
                    <div>
                        <h3 class="fw-bold text-dark mb-0">{{ user.username }}</h3>
                        <p class="text-muted mb-0 small">Account registered on {{ user.created_at.strftime('%B %d, %Y') }}</p>
                    </div>
                </div>

                <h5 class="fw-bold text-dark mb-3"><i class="bi bi-person-vcard text-primary me-2"></i> Account Details</h5>
                <div class="row g-3 mb-4">
                    <div class="col-sm-6">
                        <div class="p-3 bg-light rounded-3 border">
                            <small class="text-muted d-block fw-semibold text-uppercase">Username</small>
                            <span class="fs-6 fw-bold text-dark">{{ user.username }}</span>
                        </div>
                    </div>
                    <div class="col-sm-6">
                        <div class="p-3 bg-light rounded-3 border">
                            <small class="text-muted d-block fw-semibold text-uppercase">Email Address</small>
                            <span class="fs-6 fw-bold text-dark">{{ user.email }}</span>
                        </div>
                    </div>
                </div>

                <h5 class="fw-bold text-dark mb-3"><i class="bi bi-link-45deg text-primary me-2"></i> Connected REST API Configuration</h5>
                <div class="p-3 bg-light rounded-3 border mb-4">
                    <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
                        <span class="fw-semibold text-dark">Target API Base URL:</span>
                        <span class="badge bg-primary-subtle text-primary">Injected from .env (API_BASE_URL)</span>
                    </div>
                    <code class="fs-6 text-primary fw-bold d-block mb-2">{{ api_base_url }}</code>
                    <small class="text-muted">All client-side JavaScript calls dynamically target this URL with CORS enabled.</small>
                </div>

                <div class="d-flex justify-content-between align-items-center pt-3 border-top">
                    <a href="{{ url_for('dashboard') }}" class="btn btn-outline-secondary">
                        <i class="bi bi-arrow-left me-1"></i> Back to Dashboard
                    </a>
                    <a href="{{ url_for('logout') }}" class="btn btn-danger">
                        <i class="bi bi-box-arrow-right me-1"></i> Sign Out
                    </a>
                </div>
            </div>
        </div>
    </div>
</div>
{% endblock %}
`
  },
  {
    name: 'static/css/style.css',
    path: 'static/css/style.css',
    category: 'static',
    description: 'Custom responsive stylesheet for ProductHub client web application.',
    content: `/* ProductHub Custom Styling */
body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    color: #2b3035;
}

.table th {
    font-size: 0.85rem;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    font-weight: 600;
}

.table td {
    vertical-align: middle;
}

.card {
    transition: box-shadow 0.2s ease;
}

.input-group-text {
    border-color: #dee2e6;
}

.form-control:focus, .form-select:focus {
    border-color: #0d6efd;
    box-shadow: 0 0 0 0.2rem rgba(13, 110, 253, 0.15);
}

.badge {
    font-weight: 600;
    letter-spacing: 0.3px;
}
`
  },
  {
    name: 'static/js/products.js',
    path: 'static/js/products.js',
    category: 'static',
    description: 'Modular JavaScript handling Fetch API CRUD operations, modals, search, and category filters.',
    content: `/**
 * ProductHub — Products Management JavaScript
 * Communicates with Project 1 Flask REST API via JavaScript Fetch API
 */

// Global State
let allProducts = [];
let searchDebounceTimeout = null;

// Bootstrap Modal Instances
let createModalInstance = null;
let editModalInstance = null;
let viewModalInstance = null;
let deleteModalInstance = null;

// Initialize on DOM Ready
document.addEventListener("DOMContentLoaded", () => {
    // Initialize modals
    createModalInstance = new bootstrap.Modal(document.getElementById("createProductModal"));
    editModalInstance = new bootstrap.Modal(document.getElementById("editProductModal"));
    viewModalInstance = new bootstrap.Modal(document.getElementById("viewProductModal"));
    deleteModalInstance = new bootstrap.Modal(document.getElementById("deleteProductModal"));

    // Event Listeners for Search & Filter
    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            clearTimeout(searchDebounceTimeout);
            searchDebounceTimeout = setTimeout(() => {
                filterAndRenderProducts();
            }, 300);
        });
    }

    const categoryFilter = document.getElementById("categoryFilter");
    if (categoryFilter) {
        categoryFilter.addEventListener("change", () => {
            filterAndRenderProducts();
        });
    }

    // Initial Fetch
    fetchProducts();
});

/**
 * Fetch all products from Project 1 REST API
 */
async function fetchProducts() {
    const loadingEl = document.getElementById("productsLoading");
    const errorEl = document.getElementById("productsError");
    const emptyEl = document.getElementById("productsEmpty");
    const tableEl = document.getElementById("productsTable");

    loadingEl.classList.remove("d-none");
    errorEl.classList.add("d-none");
    emptyEl.classList.add("d-none");
    tableEl.classList.add("d-none");

    try {
        const response = await fetch(\`\${window.API_BASE_URL}/api/products\`, {
            method: "GET",
            headers: {
                "Accept": "application/json"
            }
        });

        if (!response.ok) {
            throw new Error(\`Server returned status \${response.status}: \${response.statusText}\`);
        }

        const result = await response.json();

        if (!result.success) {
            throw new Error(result.message || "Failed to retrieve products");
        }

        allProducts = result.data || [];
        populateCategoryOptions(allProducts);
        filterAndRenderProducts();

    } catch (error) {
        console.error("fetchProducts error:", error);
        loadingEl.classList.add("d-none");
        errorEl.classList.remove("d-none");
        document.getElementById("productsErrorMessage").innerText = 
            \`Failed to connect to REST API at \${window.API_BASE_URL}. Error: \${error.message}\`;
    }
}

/**
 * Filter and render products in the table
 */
function filterAndRenderProducts() {
    const searchVal = document.getElementById("searchInput").value.trim().toLowerCase();
    const categoryVal = document.getElementById("categoryFilter").value;

    const filtered = allProducts.filter(product => {
        const matchCategory = !categoryVal || product.category.toLowerCase() === categoryVal.toLowerCase();
        const matchSearch = !searchVal || 
            product.name.toLowerCase().includes(searchVal) || 
            (product.description && product.description.toLowerCase().includes(searchVal));
        return matchCategory && matchSearch;
    });

    const loadingEl = document.getElementById("productsLoading");
    const emptyEl = document.getElementById("productsEmpty");
    const tableEl = document.getElementById("productsTable");
    const tbody = document.getElementById("productsTableBody");

    loadingEl.classList.add("d-none");

    if (filtered.length === 0) {
        emptyEl.classList.remove("d-none");
        tableEl.classList.add("d-none");
    } else {
        emptyEl.classList.add("d-none");
        tableEl.classList.remove("d-none");
        renderTableRows(filtered, tbody);
    }
}

/**
 * Render table rows
 */
function renderTableRows(products, tbody) {
    tbody.innerHTML = "";

    products.forEach(p => {
        const tr = document.createElement("tr");

        let stockBadge = '<span class="badge bg-success">In Stock (' + p.stock + ')</span>';
        if (p.stock === 0) {
            stockBadge = '<span class="badge bg-danger">Out of Stock (0)</span>';
        } else if (p.stock < 5) {
            stockBadge = '<span class="badge bg-danger">Critical (' + p.stock + ')</span>';
        } else if (p.stock < 10) {
            stockBadge = '<span class="badge bg-warning text-dark">Low (' + p.stock + ')</span>';
        }

        tr.innerHTML = \`
            <td><span class="text-muted fw-bold">#\${p.id}</span></td>
            <td>
                <div class="fw-bold text-dark">\${escapeHtml(p.name)}</div>
                <small class="text-muted text-truncate d-inline-block" style="max-width: 250px;">\${escapeHtml(p.description || "No description")}</small>
            </td>
            <td><span class="badge bg-light text-dark border">\${escapeHtml(p.category)}</span></td>
            <td class="text-success fw-bold">$\${parseFloat(p.price).toFixed(2)}</td>
            <td>\${stockBadge}</td>
            <td class="text-end">
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-info" title="View Details" onclick="openViewModal(\${p.id})">
                        <i class="bi bi-eye"></i>
                    </button>
                    <button class="btn btn-outline-warning text-dark" title="Edit Product" onclick="openEditModal(\${p.id})">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-outline-danger" title="Delete Product" onclick="openDeleteModal(\${p.id}, '\${escapeAttr(p.name)}')">
                        <i class="bi bi-trash3"></i>
                    </button>
                </div>
            </td>
        \`;
        tbody.appendChild(tr);
    });
}

/**
 * Dynamically populate category dropdown filter
 */
function populateCategoryOptions(products) {
    const categoryFilter = document.getElementById("categoryFilter");
    const currentVal = categoryFilter.value;
    const categories = Array.from(new Set(products.map(p => p.category))).sort();

    categoryFilter.innerHTML = '<option value="">All Categories</option>';
    categories.forEach(cat => {
        const opt = document.createElement("option");
        opt.value = cat;
        opt.textContent = cat;
        if (cat === currentVal) opt.selected = true;
        categoryFilter.appendChild(opt);
    });
}

/**
 * Handle Create Product Submission (POST /api/products)
 */
async function handleCreateProduct(event) {
    event.preventDefault();
    const submitBtn = document.getElementById("createSubmitBtn");
    const alertEl = document.getElementById("createModalAlert");

    const payload = {
        name: document.getElementById("createName").value.trim(),
        category: document.getElementById("createCategory").value.trim(),
        price: parseFloat(document.getElementById("createPrice").value),
        stock: parseInt(document.getElementById("createStock").value, 10),
        description: document.getElementById("createDescription").value.trim()
    };

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span> Saving...';
    alertEl.classList.add("d-none");

    try {
        const res = await fetch(\`\${window.API_BASE_URL}/api/products\`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
            throw new Error(data.message || "Failed to create product");
        }

        // Success
        createModalInstance.hide();
        document.getElementById("createProductForm").reset();
        showAlert(\`Product "<strong>\${escapeHtml(payload.name)}</strong>" was created successfully!\`, "success");
        await fetchProducts();

    } catch (err) {
        alertEl.classList.remove("d-none");
        alertEl.innerText = err.message;
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="bi bi-check-lg me-1"></i> Save Product';
    }
}

/**
 * Open View Modal (GET /api/products/<id>)
 */
async function openViewModal(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;

    document.getElementById("viewProductId").innerText = "ID: #" + product.id;
    document.getElementById("viewProductName").innerText = product.name;
    document.getElementById("viewProductCategory").innerText = product.category;
    document.getElementById("viewProductDescription").innerText = product.description || "No description provided.";
    document.getElementById("viewProductPrice").innerText = "$" + parseFloat(product.price).toFixed(2);
    document.getElementById("viewProductStock").innerText = product.stock + " units";
    document.getElementById("viewProductCreated").innerText = product.created_at || "N/A";

    viewModalInstance.show();
}

/**
 * Open Edit Modal with pre-filled inputs
 */
function openEditModal(productId) {
    const product = allProducts.find(p => p.id === productId);
    if (!product) return;

    document.getElementById("editProductId").value = product.id;
    document.getElementById("editName").value = product.name;
    document.getElementById("editCategory").value = product.category;
    document.getElementById("editPrice").value = product.price;
    document.getElementById("editStock").value = product.stock;
    document.getElementById("editDescription").value = product.description || "";
    document.getElementById("editModalAlert").classList.add("d-none");

    editModalInstance.show();
}

/**
 * Handle Update Product Submission (PUT /api/products/<id>)
 */
async function handleUpdateProduct(event) {
    event.preventDefault();
    const productId = document.getElementById("editProductId").value;
    const submitBtn = document.getElementById("editSubmitBtn");
    const alertEl = document.getElementById("editModalAlert");

    const payload = {
        name: document.getElementById("editName").value.trim(),
        category: document.getElementById("editCategory").value.trim(),
        price: parseFloat(document.getElementById("editPrice").value),
        stock: parseInt(document.getElementById("editStock").value, 10),
        description: document.getElementById("editDescription").value.trim()
    };

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span> Updating...';
    alertEl.classList.add("d-none");

    try {
        const res = await fetch(\`\${window.API_BASE_URL}/api/products/\${productId}\`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
            throw new Error(data.message || "Failed to update product");
        }

        editModalInstance.hide();
        showAlert(\`Product #\${productId} updated successfully!\`, "success");
        await fetchProducts();

    } catch (err) {
        alertEl.classList.remove("d-none");
        alertEl.innerText = err.message;
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="bi bi-save me-1"></i> Update Changes';
    }
}

/**
 * Open Delete Confirmation Modal
 */
function openDeleteModal(productId, productName) {
    document.getElementById("deleteProductId").value = productId;
    document.getElementById("deleteProductName").innerText = productName;
    deleteModalInstance.show();
}

/**
 * Execute Delete (DELETE /api/products/<id>)
 */
async function executeDeleteProduct() {
    const productId = document.getElementById("deleteProductId").value;
    const confirmBtn = document.getElementById("confirmDeleteBtn");

    confirmBtn.disabled = true;
    confirmBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span> Deleting...';

    try {
        const res = await fetch(\`\${window.API_BASE_URL}/api/products/\${productId}\`, {
            method: "DELETE",
            headers: {
                "Accept": "application/json"
            }
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
            throw new Error(data.message || "Failed to delete product");
        }

        deleteModalInstance.hide();
        showAlert(\`Product #\${productId} deleted successfully.\`, "warning");
        await fetchProducts();

    } catch (err) {
        alert("Error deleting product: " + err.message);
    } finally {
        confirmBtn.disabled = false;
        confirmBtn.innerHTML = '<i class="bi bi-trash3 me-1"></i> Yes, Delete Product';
    }
}

/**
 * Helper to display toast/alert on top of table
 */
function showAlert(message, type = "success") {
    const container = document.getElementById("productAlertContainer");
    if (!container) return;

    container.innerHTML = \`
        <div class="alert alert-\${type} alert-dismissible fade show shadow-sm" role="alert">
            \${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    \`;
}

function escapeHtml(text) {
    if (!text) return "";
    return text.toString().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeAttr(text) {
    if (!text) return "";
    return text.toString().replace(/'/g, "\\\\'").replace(/"/g, "&quot;");
}
`
  },
  {
    name: 'README.md',
    path: 'README.md',
    category: 'doc',
    description: 'Complete documentation for product-api-client.',
    content: `# Project 2: Authenticated Flask API Client (product-api-client)

An authenticated web client application built with **Python 3.11**, **Flask**, **SQLite**, **Bootstrap 5**, and **Fetch API**, designed to authenticate users and consume live REST endpoints from **Project 1 (\`python-api-backend\`)**.

---

## Features
- **User Authentication:** Registration, Login with Werkzeug password hashing, Session management, and Protected Routes.
- **REST API Integration:** Consumes Project 1 REST endpoints asynchronously using the JavaScript Fetch API.
- **Dashboard Overview:** Displays live inventory metrics, total products count, categories, low stock indicators, and API health status.
- **Full CRUD Management:** Create, Read (search & category filtering), Update, and Delete products with responsive Bootstrap 5 modals.
- **Cold Start & Error Resilience:** Friendly loading spinners, retry buttons, and timeout protection for Render cold starts.
- **Render Production Ready:** Configured with Gunicorn, runtime specifications, and environment variables.

---

## Tech Stack
- **Backend:** Flask 3.0.3, Flask-SQLAlchemy 3.1.1, Werkzeug 3.0.3, Requests 2.32.3
- **Frontend:** HTML5, Bootstrap 5.3, Bootstrap Icons, Custom CSS, Modern JavaScript (ES6+ Fetch)
- **Database:** SQLite (local instance for user auth)
- **WSGI Server:** Gunicorn 22.0.0

---

## Directory Structure
\`\`\`text
product-api-client/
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
│   └── users.db
├── templates/
│   ├── base.html
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   ├── products.html
│   └── profile.html
└── static/
    ├── css/
    │   └── style.css
    └── js/
        └── products.js
\`\`\`

---

## Local Setup & Execution

### 1. Navigate to the Client Directory
\`\`\`bash
cd product-api-client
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

Edit \`.env\`:
\`\`\`env
SECRET_KEY=generate_a_random_secure_hex_key_here
API_BASE_URL=http://127.0.0.1:5000
DATABASE_URL=sqlite:///instance/users.db
\`\`\`

*(Note: If Project 1 is deployed on Render, set \`API_BASE_URL=https://your-api-backend.onrender.com\`)*

### 5. Run the Application
\`\`\`bash
python app.py
\`\`\`
The application will run on **http://127.0.0.1:5001**.

---

## Testing Local Connection (Project 1 + Project 2)

1. Start Project 1 in Terminal 1 on Port 5000:
   \`\`\`bash
   cd python-api-backend && source venv/bin/activate && python app.py
   \`\`\`
2. Start Project 2 in Terminal 2 on Port 5001:
   \`\`\`bash
   cd product-api-client && source venv/bin/activate && python app.py
   \`\`\`
3. Open \`http://localhost:5001\` in your browser.
4. Click **Register** and create an account (e.g. \`admin\`, \`admin@example.com\`, password: \`secret123\`).
5. Log in with your new credentials.
6. Open **Dashboard** to verify that live product statistics are loaded from Project 1.
7. Open **Products** to test searching, category filtering, adding a new item, editing an item, and deleting an item.

---

## GitHub Repository Setup

\`\`\`bash
# Navigate to project root
cd product-api-client

# Initialize git
git init
git add .
git commit -m "Initial commit - API client application"
git branch -M main

# Add your GitHub repository remote and push
git remote add origin https://github.com/YOUR_USERNAME/product-api-client.git
git push -u origin main
\`\`\`

---

## Render Deployment Steps

1. Log into your dashboard on [Render.com](https://render.com).
2. Click **New +** and select **Web Service**.
3. Connect your **\`product-api-client\`** GitHub repository.
4. Configure the Web Service settings:
   - **Name:** \`product-api-client\`
   - **Runtime:** \`Python 3\`
   - **Build Command:** \`pip install -r requirements.txt\`
   - **Start Command:** \`gunicorn app:app\`
5. In **Environment Variables**, add:
   - \`SECRET_KEY\` = \`random_secure_hex_key\`
   - \`API_BASE_URL\` = \`https://python-api-backend.onrender.com\` *(use your deployed Project 1 URL!)*
6. Click **Deploy Web Service**.
7. In Project 1's Render Web Service settings, verify that \`ALLOWED_ORIGINS\` includes your new Project 2 domain (\`https://product-api-client.onrender.com\`).
8. Open your live Project 2 website on Render, register an account, and enjoy managing your products!
`
  }
];
